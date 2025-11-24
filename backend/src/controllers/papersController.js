const path = require("path");
const fs = require("fs");
const Paper = require("../models/Paper");
const Assignment = require("../models/Assignment");
const Notification = require("../models/Notification");
const User = require("../models/User");

exports.create = async (req, res) => {
  try {
    const { title, abstract, keywords, authors, topic } = req.body || {};
    if (!title) return res.status(400).json({ message: "Thiếu tiêu đề" });
    if (!req.file) return res.status(400).json({ message: "Thiếu file bài báo" });

    const userId = req.session.user.userId;

    const kw = keywords ? String(keywords).split(",").map((s) => s.trim()).filter(Boolean) : [];
    const au = authors ? String(authors).split(",").map((s) => s.trim()).filter(Boolean) : [];

    const paper = await Paper.create({
      ownerId: userId,
      title,
      abstract,
      keywords: kw,
      authors: au,
      topic,
      versions: [
        {
          filePath: path.join("/uploads/papers", path.basename(req.file.path)),
          originalName: req.file.originalname,
        },
      ],
    });

    // Thông báo cho Ban tổ chức về bài nộp mới
    try {
      const organizers = await User.find(
        { role: "organizer", deleted: { $ne: true } },
        { _id: 1 }
      ).lean();
      if (organizers.length) {
        const msg = `Có bài báo mới "${paper.title}" được nộp.`;
        const data = { paperId: String(paper._id), ownerId: String(userId) };
        const notis = organizers.map((o) => ({
          userId: o._id,
          type: "general",
          message: msg,
          data,
        }));
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify organizers on paper submit error:", e);
    }

    res.status(201).json({ id: paper._id });
  } catch (err) {
    console.error("Create paper error:", err);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

exports.listMine = async (req, res) => {
  try {
    const userId = req.session.user.userId;
    const items = await Paper.find({ ownerId: userId, deleted: { $ne: true } }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("List papers error:", err);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

exports.getOne = async (req, res) => {
  try {
    const userId = req.session.user.userId;
    const paper = await Paper.findOne({ _id: req.params.id, ownerId: userId, deleted: { $ne: true } });
    if (!paper) return res.status(404).json({ message: "Không tìm thấy" });
    res.json(paper);
  } catch (err) {
    console.error("Get paper error:", err);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

exports.addRevision = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Thiếu file" });
    const userId = req.session.user.userId;
    const paper = await Paper.findOne({ _id: req.params.id, ownerId: userId, deleted: { $ne: true } });
    if (!paper) return res.status(404).json({ message: "Không tìm thấy" });

    paper.versions.push({
      filePath: path.join("/uploads/papers", path.basename(req.file.path)),
      originalName: req.file.originalname,
      note: req.body?.note,
    });
    // Khi tác giả nộp bản sửa đổi: giữ nguyên reviewer cũ và mở lại vòng phản biện
    paper.status = "under_review";
    await paper.save();
    // Đặt lại trạng thái phân công cho reviewer cũ để họ thấy "Chưa phản biện"
    await Assignment.updateMany(
      { paperId: paper._id, deleted: { $ne: true } },
      { status: "assigned" }
    );

    // Thông báo cho Ban tổ chức và reviewer về bản sửa
    try {
      const [organizers, assignments] = await Promise.all([
        User.find({ role: "organizer", deleted: { $ne: true } }, { _id: 1 }).lean(),
        Assignment.find({ paperId: paper._id, deleted: { $ne: true } }, { reviewerId: 1 }).lean(),
      ]);

      const notis = [];
      const msgOrg = `Tác giả đã nộp bản sửa đổi cho bài báo "${paper.title}".`;
      const dataBase = { paperId: String(paper._id) };

      organizers.forEach((o) => {
        notis.push({
          userId: o._id,
          type: "general",
          message: msgOrg,
          data: dataBase,
        });
      });

      const reviewerIds = Array.from(
        new Set(assignments.map((a) => String(a.reviewerId)))
      );
      reviewerIds.forEach((rid) => {
        notis.push({
          userId: rid,
          type: "review",
          message: `Bài báo "${paper.title}" đã có bản sửa đổi, vui lòng phản biện lại.`,
          data: dataBase,
        });
      });

      if (notis.length) {
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify on paper revision error:", e);
    }

    res.json({ message: "Đã nộp bản sửa đổi" });
  } catch (err) {
    console.error("Add revision error:", err);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};
