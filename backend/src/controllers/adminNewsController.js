const News = require("../models/News");
const User = require("../models/User");
const Notification = require("../models/Notification");

async function createNotificationForUsers(userIds, payload) {
  if (!Array.isArray(userIds) || userIds.length === 0) return;
  const docs = userIds.map((userId) => ({
    userId,
    type: "general",
    message: payload.message,
    data: payload.data,
  }));
  try {
    await Notification.insertMany(docs);
  } catch (err) {
    console.error("admin news notification error:", err);
  }
}

exports.list = async (_req, res) => {
  try {
    const items = await News.find({}).sort({ updatedAt: -1 }).lean();
    res.json(items.map((n) => ({
      id: String(n._id),
      title: n.title,
      status: n.status,
      deleted: !!n.deleted,
      cover: n.cover || null,
      date: n.publishedAt || n.createdAt,
      updatedAt: n.updatedAt,
    })));
  } catch (err) {
    console.error("admin news list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.get = async (req, res) => {
  try {
    const n = await News.findOne({ _id: req.params.id }).lean();
    if (!n) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({
      id: String(n._id),
      title: n.title,
      summary: n.summary || "",
      content: n.content || "",
      blocks: Array.isArray(n.blocks) ? n.blocks : [],
      status: n.status,
      publishedAt: n.publishedAt,
      cover: n.cover || "",
      reviewNote: n.reviewNote || "",
    });
  } catch (err) {
    console.error("admin news get error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, summary, content, status, coverUrl } = req.body || {};
    // blocks can be JSON string (multipart) or array
    let { blocks } = req.body || {};
    if (typeof blocks === 'string') {
      try { blocks = JSON.parse(blocks); } catch { blocks = undefined; }
    }
    if (!Array.isArray(blocks)) blocks = undefined;
    if (!title) return res.status(400).json({ message: "Thiếu tiêu đề" });
    const user = req.session?.user || {};
    const now = new Date();
    const role = (req.session?.user?.roles || [])[0];

    let finalStatus = "draft";
    let publishedAt;
    if (role === "secretary") {
      // Ban thư ký chỉ được gửi xét duyệt hoặc lưu bản nháp
      if (status === "pending_review") {
        finalStatus = "pending_review";
      }
    } else if (["admin", "organizer"].includes(role)) {
      if (status === "published") {
        finalStatus = "published";
        publishedAt = now;
      } else if (status === "pending_review") {
        finalStatus = "pending_review";
      } else if (status === "revision_requested") {
        finalStatus = "revision_requested";
      } else {
        finalStatus = "draft";
      }
    }

    const n = await News.create({
      title,
      summary,
      content,
      ...(blocks ? { blocks } : {}),
      status: finalStatus,
      publishedAt,
      authorId: user.userId,
      authorName: user.username,
      cover: req.file ? ("/uploads/news/" + require('path').basename(req.file.path)) : (coverUrl || undefined),
    });

    // Notifications giữa Ban thư ký và Admin/Ban tổ chức
    try {
      if (role === "secretary" && finalStatus === "pending_review") {
        // Thư ký gửi tin chờ duyệt -> thông báo cho Admin/BTC
        const reviewers = await User.find(
          { role: { $in: ["admin", "organizer"] }, deleted: { $ne: true } },
          { _id: 1 }
        ).lean();
        await createNotificationForUsers(
          reviewers.map((u) => u._id),
          {
            message: `Tin tức "${title}" đang chờ duyệt.`,
            data: {
              kind: "news",
              action: "pending_review",
              newsId: String(n._id),
              title,
            },
          }
        );
      } else if (
        ["admin", "organizer"].includes(role) &&
        finalStatus === "published" &&
        n.authorId &&
        String(n.authorId) !== String(user.userId)
      ) {
        // Admin/BTC đăng tin cho tác giả khác -> thông báo cho tác giả (thư ký)
        await createNotificationForUsers(
          [n.authorId],
          {
            message: `Tin tức "${title}" đã được duyệt và đăng.`,
            data: {
              kind: "news",
              action: "published",
              newsId: String(n._id),
              title,
            },
          }
        );
      }
    } catch (notifyErr) {
      console.error("admin news create notify error:", notifyErr);
    }

    res.status(201).json({ id: String(n._id) });
  } catch (err) {
    console.error("admin news create error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, summary, content, status, coverUrl, reviewNote } = req.body || {};
    const role = (req.session?.user?.roles || [])[0];

    // Load existing to enforce extra rules (e.g. secretary cannot edit published)
    const existing = await News.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ message: "Không tìm thấy" });
    if (role === "secretary" && existing.status === "published") {
      return res.status(403).json({ message: "Không được sửa tin đã xuất bản" });
    }

    const update = { title, summary, content };
    // parse blocks
    let { blocks } = req.body || {};
    if (typeof blocks === 'string') {
      try { blocks = JSON.parse(blocks); } catch { blocks = undefined; }
    }
    if (Array.isArray(blocks)) update.blocks = blocks;
    if (typeof status !== "undefined") {
      if (role === "secretary") {
        // Ban thư ký: chỉ được lưu nháp hoặc gửi xét duyệt
        if (status === "pending_review") {
          update.status = "pending_review";
          update.publishedAt = undefined;
        } else {
          update.status = "draft";
          update.publishedAt = undefined;
        }
      } else if (["admin", "organizer"].includes(role)) {
        if (status === "published") {
          update.status = "published";
          update.publishedAt = new Date();
          // Khi xuất bản, xoá ghi chú yêu cầu sửa (nếu có)
          update.reviewNote = undefined;
          update.deleted = false;
        } else if (status === "pending_review") {
          update.status = "pending_review";
          update.publishedAt = undefined;
        } else if (status === "revision_requested") {
          update.status = "revision_requested";
          update.publishedAt = undefined;
        } else {
          // Bản nháp
          update.status = "draft";
          update.publishedAt = undefined;
        }
      }
    }
    // Chỉ Admin/BTC mới được ghi ghi chú yêu cầu sửa
    if (
      ["admin", "organizer"].includes(role) &&
      typeof reviewNote === "string" &&
      update.status !== "published"
    ) {
      update.reviewNote = reviewNote;
    }
    if (req.file) update.cover = "/uploads/news/" + require('path').basename(req.file.path);
    else if (typeof coverUrl === 'string') update.cover = coverUrl;
    const prevStatus = existing.status;
    const n = await News.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!n) return res.status(404).json({ message: "Không tìm thấy" });

    // Notifications cho các bước xét duyệt / yêu cầu sửa
    try {
      const newStatus = n.status;
      const titleForMsg = n.title || existing.title || "tin tức";

      if (role === "secretary") {
        // Thư ký chuyển tin sang trạng thái chờ duyệt
        if (prevStatus !== "pending_review" && newStatus === "pending_review") {
          const reviewers = await User.find(
            { role: { $in: ["admin", "organizer"] }, deleted: { $ne: true } },
            { _id: 1 }
          ).lean();
          await createNotificationForUsers(
            reviewers.map((u) => u._id),
            {
              message: `Tin tức "${titleForMsg}" đang chờ duyệt.`,
              data: {
                kind: "news",
                action: "pending_review",
                newsId: String(n._id),
                title: titleForMsg,
              },
            }
          );
        }
      } else if (["admin", "organizer"].includes(role) && n.authorId) {
        // Admin/BTC duyệt hoặc yêu cầu sửa cho tác giả (thư ký)
        const authorId = n.authorId;
        if (prevStatus !== "published" && newStatus === "published" && String(authorId) !== String(req.session?.user?.userId)) {
          await createNotificationForUsers(
            [authorId],
            {
              message: `Tin tức "${titleForMsg}" đã được duyệt và đăng.`,
              data: {
                kind: "news",
                action: "published",
                newsId: String(n._id),
                title: titleForMsg,
              },
            }
          );
        } else if (prevStatus !== "revision_requested" && newStatus === "revision_requested") {
          const note = typeof n.reviewNote === "string" && n.reviewNote.trim()
            ? ` Nội dung yêu cầu: ${n.reviewNote.trim()}`
            : "";
          await createNotificationForUsers(
            [authorId],
            {
              message: `Tin tức "${titleForMsg}" cần chỉnh sửa.${note}`,
              data: {
                kind: "news",
                action: "revision_requested",
                newsId: String(n._id),
                title: titleForMsg,
              },
            }
          );
        }
      }
    } catch (notifyErr) {
      console.error("admin news update notify error:", notifyErr);
    }

    res.json({ message: "Đã lưu" });
  } catch (err) {
    console.error("admin news update error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const n = await News.findByIdAndUpdate(req.params.id, { deleted: true }, { new: true });
    if (!n) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({ message: "Đã xoá (ẩn)" });
  } catch (err) {
    console.error("admin news delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.unhide = async (req, res) => {
  try {
    const n = await News.findByIdAndUpdate(req.params.id, { deleted: false }, { new: true });
    if (!n) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({ message: "Đã bật hiển thị", status: n.status });
  } catch (err) {
    console.error("admin news unhide error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
