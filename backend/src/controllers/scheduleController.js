const Schedule = require("../models/Schedule");
const Paper = require("../models/Paper");
const Notification = require("../models/Notification");

exports.list = async (_req, res) => {
  try {
    const items = await Schedule.find({ deleted: { $ne: true } })
      .sort({ startAt: 1 })
      .lean();
    res.json(
      items.map((s) => ({
        id: String(s._id),
        paperId: s.paperId ? String(s.paperId) : "",
        requestId: s.requestId ? String(s.requestId) : "",
        title: s.title || "",
        presenterName: s.presenterName,
        room: s.room,
        startAt: s.startAt,
        endAt: s.endAt,
        note: s.note,
        status: s.status || "pending",
      }))
    );
  } catch (err) {
    console.error("schedule list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// List schedules by schedule request (for organizer/secretary)
exports.listByRequest = async (req, res) => {
  try {
    const requestId = req.params.requestId;
    if (!requestId) {
      return res.status(400).json({ message: "Thiếu requestId" });
    }
    const items = await Schedule.find({
      deleted: { $ne: true },
      requestId,
    })
      .sort({ startAt: 1 })
      .lean();
    res.json(
      items.map((s) => ({
        id: String(s._id),
        paperId: s.paperId ? String(s.paperId) : "",
        requestId: s.requestId ? String(s.requestId) : "",
        title: s.title || "",
        presenterName: s.presenterName,
        room: s.room,
        startAt: s.startAt,
        endAt: s.endAt,
        note: s.note,
        status: s.status || "pending",
      }))
    );
  } catch (err) {
    console.error("schedule listByRequest error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Public read-only schedule for conference website
exports.publicList = async (_req, res) => {
  try {
    const items = await Schedule.find({
      deleted: { $ne: true },
      $or: [{ status: "approved" }, { status: { $exists: false } }],
    })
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
    const {
      paperId,
      requestId,
      title,
      presenterName,
      room,
      startAt,
      endAt,
      note,
    } = req.body || {};
    if (!startAt) return res.status(400).json({ message: "Thiếu dữ liệu" });

    const payload = {
      title: title || "",
      presenterName,
      room,
      startAt,
      endAt,
      note,
      createdBy: req.session?.user?.userId || undefined,
    };

    if (paperId) {
      payload.paperId = paperId;
    }

    if (requestId) {
      payload.requestId = requestId;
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

    // Nếu được tạo từ yêu cầu lập lịch, gửi thông báo cho ban tổ chức
    if (requestId) {
      try {
        const reqDoc = await require("../models/ScheduleRequest").findById(
          requestId
        );
        if (reqDoc && reqDoc.organizerId) {
          await Notification.create({
            userId: reqDoc.organizerId,
            type: "schedule",
            message: "Ban thư ký đã thêm một phiên vào lịch trình theo yêu cầu của bạn.",
            data: { scheduleId: String(s._id), requestId: String(requestId) },
          });
        }
      } catch (e) {
        console.error("notify organizer on schedule create from request error:", e);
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
    const user = req.session?.user;
    const role = (user?.roles && user.roles[0]) || user?.role || "author";
    const { title, presenterName, room, startAt, endAt, note, status } =
      req.body || {};

    const s = await Schedule.findById(req.params.id);
    if (!s || s.deleted) {
      return res.status(404).json({ message: "Không tìm thấy" });
    }

    const update = {};

    // Cho phép thư ký chỉnh sửa nội dung phiên (khi chưa bị xoá)
    if (role === "secretary" || role === "admin") {
      if (title !== undefined) update.title = title;
      if (presenterName !== undefined) update.presenterName = presenterName;
      if (room !== undefined) update.room = room;
      if (startAt !== undefined) update.startAt = startAt;
      if (endAt !== undefined) update.endAt = endAt;
      if (note !== undefined) update.note = note;
    }

    // Chỉ ban tổ chức được phép xét duyệt (đổi trạng thái)
    if (role === "organizer" || role === "admin") {
      if (status && ["pending", "approved", "rejected"].includes(status)) {
        update.status = status;
      }
    }

    if (Object.keys(update).length === 0) {
      return res.json({ message: "Không có thay đổi" });
    }

    const updated = await Schedule.findByIdAndUpdate(s._id, update, {
      new: true,
    });

    // Nếu organizer đổi trạng thái, gửi thông báo cho người tạo phiên
    if (
      (role === "organizer" || role === "admin") &&
      update.status &&
      updated?.createdBy
    ) {
      try {
        let msg = "Trạng thái của một phiên trong lịch trình đã được cập nhật.";
        if (update.status === "approved") {
          msg =
            "Một phiên trong lịch trình bạn tạo đã được ban tổ chức phê duyệt.";
        } else if (update.status === "rejected") {
          msg =
            "Một phiên trong lịch trình bạn tạo đã bị từ chối bởi ban tổ chức.";
        }
        await Notification.create({
          userId: updated.createdBy,
          type: "schedule",
          message: msg,
          data: { scheduleId: String(updated._id), status: update.status },
        });
      } catch (e) {
        console.error("notify schedule creator on status change error:", e);
      }
    }

    res.json({ message: "Đã cập nhật" });
  } catch (err) {
    console.error("schedule update error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const s = await Schedule.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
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
