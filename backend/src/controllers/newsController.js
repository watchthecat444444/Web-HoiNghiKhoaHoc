const News = require("../models/News");

exports.listPublic = async (_req, res) => {
  try {
    const items = await News.find({ status: "published", deleted: { $ne: true } })
      .sort({ publishedAt: -1, createdAt: -1 })
      .select({ title: 1, summary: 1, publishedAt: 1, cover: 1 })
      .lean();
    res.json(items.map((n) => ({ id: String(n._id), title: n.title, summary: n.summary || "", date: n.publishedAt || n.createdAt, cover: n.cover || null })));
  } catch (err) {
    console.error("news list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPublic = async (req, res) => {
  try {
    const id = req.params.id;
    const n = await News.findOne({ _id: id, status: "published", deleted: { $ne: true } }).lean();
    if (!n) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({
      id: String(n._id),
      title: n.title,
      author: n.authorName || "Ban tổ chức",
      date: n.publishedAt || n.createdAt,
      content: n.content || "",
      blocks: Array.isArray(n.blocks) ? n.blocks : [],
      summary: n.summary || "",
      cover: n.cover || null,
    });
  } catch (err) {
    console.error("news get error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
