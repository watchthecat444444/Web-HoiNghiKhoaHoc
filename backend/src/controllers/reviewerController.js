const Paper = require("../models/Paper");
const Assignment = require("../models/Assignment");
const Review = require("../models/Review");
const Notification = require("../models/Notification");
const User = require("../models/User");

exports.listMyAssignments = async (req, res) => {
  try {
    const reviewerId = req.session?.user?.userId;
    const asgs = await Assignment.find({ reviewerId, deleted: { $ne: true } }).sort({ assignedAt: -1 }).lean();
    const paperIds = asgs.map((a) => a.paperId);
    const papers = await Paper.find({ _id: { $in: paperIds }, deleted: { $ne: true } }, { title: 1, versions: 1, status: 1 }).lean();
    const paperMap = new Map(papers.map((p) => [String(p._id), p]));
    const result = asgs.map((a) => {
      const p = paperMap.get(String(a.paperId));
      const latest = p?.versions && p.versions.length ? p.versions[p.versions.length - 1] : null;
      return {
        assignmentId: String(a._id),
        paperId: String(a.paperId),
        title: p?.title || "(Không tên)",
        fileUrl: latest?.filePath || null,
        status: a.status,
      };
    });
    res.json(result);
  } catch (err) {
    console.error("listMyAssignments error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAssignedPaper = async (req, res) => {
  try {
    const reviewerId = req.session?.user?.userId;
    const paperId = req.params.paperId;
    const a = await Assignment.findOne({ paperId, reviewerId, deleted: { $ne: true } }).lean();
    if (!a) return res.status(404).json({ message: "Không có phân công" });
    const p = await Paper.findOne({ _id: paperId, deleted: { $ne: true } }, { title: 1, abstract: 1, keywords: 1, versions: 1, topic: 1 }).lean();
    if (!p) return res.status(404).json({ message: "Không tìm thấy" });
    // Ẩn danh: không gửi authors, owner
    res.json({
      id: String(p._id),
      title: p.title,
      abstract: p.abstract,
      keywords: p.keywords,
      topic: p.topic,
      versions: p.versions,
    });
  } catch (err) {
    console.error("getAssignedPaper error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.submitReview = async (req, res) => {
  try {
    const reviewerId = req.session?.user?.userId;
    const { assignmentId, scores, comment, recommendation } = req.body || {};
    if (!assignmentId) return res.status(400).json({ message: "Thiếu assignmentId" });
    if (!recommendation) return res.status(400).json({ message: "Thiếu khuyến nghị" });
    const a = await Assignment.findOne({ _id: assignmentId, reviewerId, deleted: { $ne: true } });
    if (!a) return res.status(404).json({ message: "Không có phân công" });
    const paper = await Paper.findOne({ _id: a.paperId, deleted: { $ne: true } });
    if (!paper) return res.status(404).json({ message: "Không tìm thấy bài báo" });
    const versionIndex = (paper.versions?.length || 1) - 1;
    const doc = await Review.findOneAndUpdate(
      { assignmentId, reviewerId },
      {
        paperId: a.paperId,
        reviewerId,
        assignmentId,
        scores: scores || {},
        comment,
        recommendation,
        paperVersionIndex: versionIndex,
        submittedAt: new Date(),
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    a.status = "submitted";
    await a.save();
    // set paper under_review if pending
    if (paper.status === "pending") {
      paper.status = "under_review";
      await paper.save();
    }

    // Thông báo cho Ban tổ chức có phản biện mới
    try {
      const organizers = await User.find(
        { role: "organizer", deleted: { $ne: true } },
        { _id: 1 }
      ).lean();
      if (organizers.length) {
        const msg = `Có phản biện mới cho bài báo "${paper.title}".`;
        const data = { paperId: String(paper._id), assignmentId: String(a._id) };
        const notis = organizers.map((o) => ({
          userId: o._id,
          type: "review",
          message: msg,
          data,
        }));
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify organizers on review submit error:", e);
    }

    res.json({ message: "Đã gửi phản biện" });
  } catch (err) {
    console.error("submitReview error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyReview = async (req, res) => {
  try {
    const reviewerId = req.session?.user?.userId;
    const assignmentId = req.params.assignmentId;
    if (!assignmentId) return res.status(400).json({ message: 'Thiếu assignmentId' });
    const r = await Review.findOne({ assignmentId, reviewerId, deleted: { $ne: true } }, { scores: 1, comment: 1, recommendation: 1, submittedAt: 1 }).lean();
    if (!r) return res.json(null);
    res.json({
      scores: r.scores || {},
      comment: r.comment || '',
      recommendation: r.recommendation || '',
      submittedAt: r.submittedAt || null,
    });
  } catch (err) {
    console.error('getMyReview error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
