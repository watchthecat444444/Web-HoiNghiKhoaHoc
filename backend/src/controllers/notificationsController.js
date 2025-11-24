const Notification = require("../models/Notification");

exports.listMine = async (req, res) => {
  try {
    const userId = req.session?.user?.userId;
    const items = await Notification.find({ userId, deleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
    res.json(items.map((n) => ({ id: String(n._id), type: n.type, message: n.message, data: n.data, read: n.read, createdAt: n.createdAt })));
  } catch (err) {
    console.error("listMine notifications error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.markRead = async (req, res) => {
  try {
    const userId = req.session?.user?.userId;
    const id = req.params.id;
    await Notification.updateOne({ _id: id, userId }, { read: true });
    res.json({});
  } catch (err) {
    console.error("markRead error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const userId = req.session?.user?.userId;
    await Notification.updateMany({ userId, read: false }, { read: true });
    res.json({});
  } catch (err) {
    console.error("markAllRead error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const userId = req.session?.user?.userId;
    const id = req.params.id;
    await Notification.updateOne({ _id: id, userId }, { deleted: true });
    res.json({});
  } catch (err) {
    console.error("remove notification error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
