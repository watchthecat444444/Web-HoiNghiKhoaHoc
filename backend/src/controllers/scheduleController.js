const Schedule = require("../models/Schedule");
const Paper = require("../models/Paper");
const Notification = require("../models/Notification");

exports.list = async (_req, res) => {
  try {
    const items = await Schedule.find({ deleted: { $ne: true } }).sort({ startAt: 1 }).lean();
    res.json(
      items.map((s) => ({
        id: String(s._id),
        paperId: s.paperId ? String(s.paperId) : "",
        title: s.title || "",
        presenterName: s.presenterName,
        room: s.room,
        startAt: s.startAt,
        endAt: s.endAt,
        note: s.note,
      }))
    );
  } catch (err) {
    console.error("schedule list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Public read-only schedule for conference website
exports.publicList = async (_req, res) => {
  try {
    const items = await Schedule.find({ deleted: { $ne: true } })
      .sort({ startAt: 1 })
      .populate("paperId", "title")
      .lean();

    res.json(
      items.map((s) => ({
        id: String(s._id),
        paperId: s.paperId?._id ? String(s.paperId._id) : String(s.paperId || ""),
        title: s.title || s.paperId?.title || "",
        room: s.room || "",
        startAt: s.startAt,
        endAt: s.endAt,
        note: s.note || "",
      }))
    );
  } catch (err) {
    console.error("schedule publicList error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// List accepted papers for scheduling (for organizer/secretary)
exports.acceptedPapers = async (_req, res) => {
  try {
    const items = await Paper.aggregate([
      { $match: { deleted: { $ne: true }, status: "accepted" } },
      { $sort: { createdAt: -1 } },
      {
        $project: {
          title: 1,
          status: 1,
          topic: 1,
          createdAt: 1,
        },
      },
    ]);
    res.json(
      items.map((p) => ({
        id: String(p._id),
        title: p.title,
        status: p.status,
        topic: p.topic,
        createdAt: p.createdAt,
      }))
    );
  } catch (err) {
    console.error("schedule acceptedPapers error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.create = async (req, res) => {
  try {
    const { paperId, title, presenterName, room, startAt, endAt, note } = req.body || {};
    if (!startAt) return res.status(400).json({ message: "Thiếu dữ liệu" });

    const payload = {
      title: title || "",
      presenterName,
      room,
      startAt,
      endAt,
      note,
    };

    if (paperId) {
      payload.paperId = paperId;
    }

    const s = await Schedule.create(payload);

    // Nếu gắn với bài báo cụ thể thì gửi thông báo cho tác giả
    if (paperId) {
      const paper = await Paper.findById(paperId);
      if (paper) {
        await Notification.create({
          userId: paper.ownerId,
          type: "schedule",
          message: `Bài báo "${paper.title}" được xếp lịch báo cáo`,
          data: { paperId: String(paper._id), startAt, room },
        });
      }
    }
    res.status(201).json({ id: String(s._id) });
  } catch (err) {
    console.error("schedule create error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, presenterName, room, startAt, endAt, note } = req.body || {};
    await Schedule.findByIdAndUpdate(req.params.id, {
      ...(title !== undefined ? { title } : {}),
      presenterName,
      room,
      startAt,
      endAt,
      note,
    });
    res.json({ message: "Đã cập nhật" });
  } catch (err) {
    console.error("schedule update error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const s = await Schedule.findByIdAndUpdate(req.params.id, { deleted: true }, { new: true });
    if (!s) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({ message: "Đã xoá (ẩn)" });
  } catch (err) {
    console.error("schedule delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.exportCsv = async (_req, res) => {
  try {
    const items = await Schedule.find({ deleted: { $ne: true } }).sort({ startAt: 1 }).lean();
    // Xuất file CSV thân thiện, bám theo UI: Ngày, Giờ, Phiên, Phòng
    // Dùng dấu chấm phẩy (;) để Excel bản địa hoá tách cột đúng
    const lines = ["date;time;title;room"];
    for (const s of items) {
      const d = s.startAt ? new Date(s.startAt) : null;
      const ok = d && !isNaN(d);
      const dateText = ok ? d.toLocaleDateString("vi-VN") : "";
      const timeText = ok
        ? d.toLocaleTimeString("vi-VN", { hour12: false, hour: "2-digit", minute: "2-digit" })
        : "";
      const row = [dateText, timeText, s.title || "", s.room || ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(";");
      lines.push(row);
    }
    // Thêm charset và BOM để Excel hiển thị đúng tiếng Việt (UTF-8)
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=conference_schedule.csv");
    res.send("\uFEFF" + lines.join("\n"));
  } catch (err) {
    console.error("schedule export error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
