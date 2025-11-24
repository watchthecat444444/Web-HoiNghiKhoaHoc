const mongoose = require("mongoose");
const Paper = require("../models/Paper");
const Assignment = require("../models/Assignment");
const Review = require("../models/Review");
const Notification = require("../models/Notification");
const User = require("../models/User");
const OrgMembershipRequest = require("../models/OrgMembershipRequest");
const { sendMail } = require("../utils/mailer");

exports.listAllPapers = async (_req, res) => {
  try {
    const items = await Paper.aggregate([
      { $match: { deleted: { $ne: true } } },
      { $sort: { createdAt: -1 } },
      { $project: { title: 1, status: 1, topic: 1, createdAt: 1, versionsCount: { $size: { $ifNull: ["$versions", []] } } } },
    ]);
    res.json(items.map((p) => ({ id: String(p._id), title: p.title, status: p.status, topic: p.topic, createdAt: p.createdAt, versionsCount: p.versionsCount || 0 })));
  } catch (err) {
    console.error("listAllPapers error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPaperDetail = async (req, res) => {
  try {
    const p = await Paper.findOne({
      _id: req.params.id,
      deleted: { $ne: true },
    }).lean();
    if (!p) return res.status(404).json({ message: "Không tìm thấy" });

    let owner = null;
    try {
      const u = await User.findOne(
        { _id: p.ownerId, deleted: { $ne: true } },
        { firstName: 1, lastName: 1, username: 1, field: 1, organization: 1 }
      ).lean();
      if (u) {
        owner = {
          id: String(u._id),
          name:
            [u.lastName, u.firstName].filter(Boolean).join(" ") ||
            u.username ||
            "",
          field: u.field || "",
          organization: u.organization || "",
        };
      }
    } catch (e) {
      console.error("getPaperDetail load owner error:", e);
    }

    res.json({
      ...p,
      owner,
    });
  } catch (err) {
    console.error("getPaperDetail error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listAssignmentsForPaper = async (req, res) => {
  try {
    const paperId = req.params.id;
    const asgs = await Assignment.find({ paperId, deleted: { $ne: true } }).lean();
    const reviewerIds = asgs.map((a) => a.reviewerId);
    const reviewers = await User.find({ _id: { $in: reviewerIds } }, { firstName: 1, lastName: 1, username: 1 }).lean();
    const rmap = new Map(reviewers.map((u) => [String(u._id), u]));
    const result = asgs.map((a) => {
      const u = rmap.get(String(a.reviewerId));
      const name = [u?.lastName, u?.firstName].filter(Boolean).join(" ") || u?.username || "Reviewer";
      return { id: String(a._id), reviewerId: String(a.reviewerId), reviewerName: name, status: a.status, deadline: a.deadline };
    });
    res.json(result);
  } catch (err) {
    console.error("listAssignmentsForPaper error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.assignReviewers = async (req, res) => {
  try {
    const paperId = req.params.id;
    let { reviewerIds, deadline, note } = req.body || {};
    if (!Array.isArray(reviewerIds) || reviewerIds.length === 0) {
      return res.status(400).json({ message: "Thiếu danh sách reviewer" });
    }
    reviewerIds = reviewerIds.map((id) => new mongoose.Types.ObjectId(id));
    const ops = reviewerIds.map((rid) => ({ paperId, reviewerId: rid, deadline, note }));
    const created = [];
    for (const op of ops) {
      try {
        const a = await Assignment.create(op);
        created.push({ id: String(a._id), reviewerId: String(a.reviewerId) });
      } catch (_) {
        // duplicate assignment — ignore
      }
    }
    const paper = await Paper.findOneAndUpdate(
      { _id: paperId, deleted: { $ne: true } },
      { status: "under_review" },
      { new: true }
    );

    // Thông báo cho reviewer về phân công
    try {
      if (paper && created.length) {
        const reviewerObjectIds = created.map((c) => c.reviewerId);
        const reviewers = await User.find(
          { _id: { $in: reviewerObjectIds }, deleted: { $ne: true } },
          { firstName: 1, lastName: 1, username: 1 }
        ).lean();
        const rmap = new Map(
          reviewers.map((u) => [
            String(u._id),
            [u.lastName, u.firstName].filter(Boolean).join(" ") || u.username || "",
          ])
        );

        const notis = created.map((c) => ({
          userId: c.reviewerId,
          type: "review",
          message: `Bạn được phân công phản biện bài báo "${paper.title}".`,
          data: { paperId: String(paper._id) },
        }));
        if (notis.length) {
          await Notification.insertMany(notis);
        }
      }
    } catch (e) {
      console.error("notify reviewers on assign error:", e);
    }

    res.json({ message: "Đã phân công", created });
  } catch (err) {
    console.error("assignReviewers error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listReviewsForPaper = async (req, res) => {
  try {
    const paperId = req.params.id;
    const reviews = await Review.find({ paperId }).sort({ submittedAt: -1 }).lean();
    res.json(reviews.map((r) => ({ id: String(r._id), scores: r.scores || { score: r.score }, comment: r.comment, recommendation: r.recommendation, submittedAt: r.submittedAt })));
  } catch (err) {
    console.error("listReviewsForPaper error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.setDecision = async (req, res) => {
  try {
    const paperId = req.params.id;
    const { decision, note } = req.body || {};
    if (!decision || !["accepted", "rejected", "revision_requested"].includes(decision)) {
      return res.status(400).json({ message: "Quyết định không hợp lệ" });
    }
    const paper = await Paper.findOneAndUpdate({ _id: paperId, deleted: { $ne: true } }, { status: decision }, { new: true });
    if (!paper) return res.status(404).json({ message: "Không tìm thấy" });

    // Notify author (in-app)
    const baseMsg = `Bài báo "${paper.title}" đã có quyết định: ${decision === 'accepted' ? 'Chấp nhận' : decision === 'rejected' ? 'Từ chối' : 'Yêu cầu sửa'}.`;
    await Notification.create({
      userId: paper.ownerId,
      type: "review",
      message: baseMsg,
      data: { paperId: String(paper._id), decision, note: note || undefined },
    });

    // Thông báo cho các reviewer đã được phân công về quyết định
    try {
      const assignments = await Assignment.find(
        { paperId: paper._id, deleted: { $ne: true } },
        { reviewerId: 1 }
      ).lean();
      const reviewerIds = Array.from(
        new Set(assignments.map((a) => String(a.reviewerId)))
      );
      if (reviewerIds.length) {
        const msgRv = `Bài báo "${paper.title}" đã có quyết định: ${
          decision === "accepted"
            ? "Chấp nhận"
            : decision === "rejected"
            ? "Từ chối"
            : "Yêu cầu sửa"
        }.`;
        const notisRv = reviewerIds.map((rid) => ({
          userId: rid,
          type: "review",
          message: msgRv,
          data: { paperId: String(paper._id), decision },
        }));
        await Notification.insertMany(notisRv);
      }
    } catch (e) {
      console.error("notify reviewers on decision error:", e);
    }

    // Email author for revision requests
    if (decision === 'revision_requested') {
      try {
        const author = await User.findOne({ _id: paper.ownerId, deleted: { $ne: true } }, { email: 1, firstName: 1, lastName: 1, username: 1 }).lean();
        const to = author?.email;
        if (to) {
          const name = [author?.lastName, author?.firstName].filter(Boolean).join(' ') || author?.username || '';
          const base = process.env.FRONTEND_URL || 'http://localhost:5173';
          const link = `${base}/author/paper/${paper._id}/edit`;
          const subject = `Yêu cầu sửa bài báo: ${paper.title}`;
          const text = `Kính gửi ${name},\n\nBài báo "${paper.title}" của bạn cần được chỉnh sửa.\n\nYêu cầu sửa đổi:\n${note || '-'}\n\nVui lòng truy cập: ${link} để nộp bản sửa đổi.\n\nTrân trọng,\nBan Tổ Chức`;
          const html = `
            <div style="font-family:Arial,sans-serif;color:#111;line-height:1.6">
              <p>Kính gửi <strong>${name}</strong>,</p>
              <p>Bài báo <strong>"${paper.title}"</strong> của bạn cần được chỉnh sửa.</p>
              <p><strong>Yêu cầu sửa đổi:</strong></p>
              <div style="white-space:pre-wrap;border-left:3px solid #0ea5a4;padding:8px 12px;background:#f8fffe;border-radius:6px">${(note || '').replace(/</g,'&lt;')}</div>
              <p>Vui lòng truy cập đường dẫn sau để nộp bản sửa đổi:</p>
              <p><a href="${link}" style="display:inline-block;background:#0ea5a4;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Nộp bản sửa đổi</a></p>
              <p style="margin-top:16px">Trân trọng,<br/>Ban Tổ Chức</p>
            </div>`;
          await sendMail(to, subject, text, html);
        }
      } catch (e) {
        console.error('send revision email error:', e);
      }
    }
    res.json({ message: "Đã cập nhật quyết định", status: paper.status });
  } catch (err) {
    console.error("setDecision error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// List author/reviewer users for organizer to propose membership
exports.listOrgUsers = async (_req, res) => {
  try {
    const users = await User.find(
      { role: { $in: ["author", "reviewer"] }, deleted: { $ne: true } },
      {
        firstName: 1,
        lastName: 1,
        username: 1,
        email: 1,
        role: 1,
        organization: 1,
        field: 1,
      }
    )
      .sort({ role: 1, username: 1 })
      .lean();

    const userIds = users.map((u) => u._id);

    let paperStatsByUser = new Map();
    let assignmentStatsByUser = new Map();

    if (userIds.length) {
      const paperAgg = await Paper.aggregate([
        {
          $match: {
            deleted: { $ne: true },
            ownerId: { $in: userIds },
          },
        },
        {
          $group: {
            _id: "$ownerId",
            total: { $sum: 1 },
            accepted: {
              $sum: {
                $cond: [{ $eq: ["$status", "accepted"] }, 1, 0],
              },
            },
            rejected: {
              $sum: {
                $cond: [{ $eq: ["$status", "rejected"] }, 1, 0],
              },
            },
            pending: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
              },
            },
            underReview: {
              $sum: {
                $cond: [{ $eq: ["$status", "under_review"] }, 1, 0],
              },
            },
            revisionRequested: {
              $sum: {
                $cond: [{ $eq: ["$status", "revision_requested"] }, 1, 0],
              },
            },
          },
        },
      ]);

      paperStatsByUser = new Map(
        paperAgg.map((p) => [
          String(p._id),
          {
            total: p.total || 0,
            accepted: p.accepted || 0,
            rejected: p.rejected || 0,
            pending: p.pending || 0,
            underReview: p.underReview || 0,
            revisionRequested: p.revisionRequested || 0,
          },
        ])
      );

      const assignmentAgg = await Assignment.aggregate([
        {
          $match: {
            deleted: { $ne: true },
            reviewerId: { $in: userIds },
          },
        },
        {
          $group: {
            _id: "$reviewerId",
            totalAssignments: { $sum: 1 },
            completedAssignments: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      ["submitted", "completed"],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]);

      assignmentStatsByUser = new Map(
        assignmentAgg.map((a) => [
          String(a._id),
          {
            totalAssignments: a.totalAssignments || 0,
            completedAssignments: a.completedAssignments || 0,
          },
        ])
      );
    }

    res.json(
      users.map((u) => ({
        id: String(u._id),
        name:
          [u.lastName, u.firstName].filter(Boolean).join(" ") || u.username || "",
        email: u.email || "",
        role: u.role || "author",
        organization: u.organization || "",
        field: u.field || "",
        kpi:
          u.role === "author"
            ? (() => {
                const stats =
                  paperStatsByUser.get(String(u._id)) || {};
                return {
                  type: "author",
                  papersTotal: stats.total || 0,
                  papersAccepted: stats.accepted || 0,
                  papersRejected: stats.rejected || 0,
                  papersPending: stats.pending || 0,
                  papersUnderReview: stats.underReview || 0,
                  papersRevisionRequested: stats.revisionRequested || 0,
                };
              })()
            : u.role === "reviewer"
            ? (() => {
                const stats =
                  assignmentStatsByUser.get(String(u._id)) || {};
                const total = stats.totalAssignments || 0;
                const completed = stats.completedAssignments || 0;
                return {
                  type: "reviewer",
                  assignmentsTotal: total,
                  assignmentsCompleted: completed,
                  assignmentsPending: total - completed > 0 ? total - completed : 0,
                };
              })()
            : null,
      }))
    );
  } catch (err) {
    console.error("listOrgUsers error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listMyMembershipRequests = async (req, res) => {
  try {
    const organizerId = req.session?.user?.userId;
    const items = await OrgMembershipRequest.find({
      organizerId,
    })
      .sort({ createdAt: -1 })
      .lean();

    const userIds = items.map((r) => r.userId);
    const users = await User.find(
      { _id: { $in: userIds } },
      { firstName: 1, lastName: 1, username: 1, email: 1, role: 1 }
    ).lean();
    const umap = new Map(users.map((u) => [String(u._id), u]));

    res.json(
      items.map((r) => {
        const u = umap.get(String(r.userId));
        const name =
          [u?.lastName, u?.firstName].filter(Boolean).join(" ") ||
          u?.username ||
          "";
        return {
          id: String(r._id),
          userId: String(r.userId),
          userName: name,
          userEmail: u?.email || "",
          userRole: u?.role || "",
          organization: r.organization,
          status: r.status,
          createdAt: r.createdAt,
          decidedAt: r.decidedAt || null,
        };
      })
    );
  } catch (err) {
    console.error("listMyMembershipRequests error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createMembershipRequest = async (req, res) => {
  try {
    const organizerId = req.session?.user?.userId;
    const { userId } = req.body || {};
    if (!userId) {
      return res.status(400).json({ message: "Thiếu userId" });
    }

    const organizer = await User.findOne(
      { _id: organizerId, role: "organizer", deleted: { $ne: true } },
      { organization: 1 }
    ).lean();
    if (!organizer || !organizer.organization) {
      return res
        .status(400)
        .json({ message: "Tài khoản tổ chức chưa được gán Tổ chức" });
    }

    const target = await User.findOne(
      {
        _id: userId,
        role: { $in: ["author", "reviewer"] },
        deleted: { $ne: true },
      },
      { role: 1, organization: 1, firstName: 1, lastName: 1, username: 1 }
    ).lean();
    if (!target) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    // Mỗi author / reviewer chỉ thuộc tối đa 1 tổ chức.
    // Nếu đã có tổ chức (dù trùng hay khác), không cho gửi yêu cầu nữa.
    if (target.organization && String(target.organization).trim()) {
      return res
        .status(400)
        .json({ message: "Người dùng đã thuộc một tổ chức, không thể gửi yêu cầu mới" });
    }

    const existing = await OrgMembershipRequest.findOne({
      organizerId,
      userId,
      organization: organizer.organization,
      status: "pending",
    }).lean();
    if (existing) {
      return res
        .status(400)
        .json({ message: "Đã có yêu cầu đang chờ duyệt cho người dùng này" });
    }

    const reqDoc = await OrgMembershipRequest.create({
      organizerId,
      userId,
      organization: organizer.organization,
      status: "pending",
    });

    // Notify all admins about new membership request
    try {
      const admins = await User.find(
        { role: "admin", deleted: { $ne: true } },
        { _id: 1 }
      ).lean();
      if (admins.length) {
        const userName =
          [target.lastName, target.firstName].filter(Boolean).join(" ") ||
          target.username ||
          "";
        const msg = `Tổ chức đề nghị thêm ${userName} vào tổ chức "${organizer.organization}".`;
        const data = {
          requestId: String(reqDoc._id),
          userId: String(userId),
          organizerId: String(organizerId),
          organization: organizer.organization,
        };
        const notis = admins.map((a) => ({
          userId: a._id,
          type: "system",
          message: msg,
          data,
        }));
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify admins on membership request error:", e);
    }

    res.status(201).json({ id: String(reqDoc._id) });
  } catch (err) {
    console.error("createMembershipRequest error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.removeMemberFromOrg = async (req, res) => {
  try {
    const organizerId = req.session?.user?.userId;
    const targetUserId = req.params.userId;

    const organizer = await User.findOne(
      { _id: organizerId, role: "organizer", deleted: { $ne: true } },
      { organization: 1 }
    ).lean();
    if (!organizer || !organizer.organization) {
      return res.status(400).json({ message: "Tài khoản tổ chức chưa được gán Tổ chức" });
    }

    if (String(organizerId) === String(targetUserId)) {
      return res.status(400).json({ message: "Không thể tự xoá khỏi tổ chức" });
    }

    const user = await User.findOne(
      {
        _id: targetUserId,
        role: { $in: ["author", "reviewer"] },
        deleted: { $ne: true },
      },
      { organization: 1, firstName: 1, lastName: 1, username: 1 }
    );
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    if (user.organization !== organizer.organization) {
      return res
        .status(400)
        .json({ message: "Người dùng không thuộc tổ chức của bạn" });
    }

    user.organization = "";
    await user.save();

    // Thông báo cho user về việc bị xoá khỏi tổ chức
    try {
      const name =
        [user.lastName, user.firstName].filter(Boolean).join(" ") ||
        user.username ||
        "";
      await Notification.create({
        userId: user._id,
        type: "general",
        message: `Bạn đã được xoá khỏi tổ chức "${organizer.organization}".`,
        data: {
          organization: organizer.organization,
          byOrganizerId: String(organizerId),
        },
      });
    } catch (e) {
      console.error("notify user on removeFromOrg error:", e);
    }

    res.json({ message: "Đã xoá khỏi tổ chức" });
  } catch (err) {
    console.error("removeMemberFromOrg error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
