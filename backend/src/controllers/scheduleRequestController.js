const ScheduleRequest = require("../models/ScheduleRequest");
const Schedule = require("../models/Schedule");
const User = require("../models/User");
const Notification = require("../models/Notification");

exports.listMine = async (req, res) => {
  try {
    const user = req.session?.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const role = (user.roles && user.roles[0]) || user.role || "author";
    const userId = user.userId;

    // Từ nay tất cả tài khoản organizer/secretary/admin
    // đều xem được toàn bộ yêu cầu lập lịch (không giới hạn theo organizerId)
    if (role !== "organizer" && role !== "secretary" && role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const requests = await ScheduleRequest.find({ deleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .lean();

    const ids = requests.map((r) => r._id);
    let statsByReq = new Map();
    if (ids.length) {
      const agg = await Schedule.aggregate([
        {
          $match: {
            deleted: { $ne: true },
            requestId: { $in: ids },
          },
        },
        {
          $group: {
            _id: "$requestId",
            total: { $sum: 1 },
            pending: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
              },
            },
            approved: {
              $sum: {
                $cond: [{ $eq: ["$status", "approved"] }, 1, 0],
              },
            },
            rejected: {
              $sum: {
                $cond: [{ $eq: ["$status", "rejected"] }, 1, 0],
              },
            },
          },
        },
      ]);
      statsByReq = new Map(
        agg.map((s) => [
          String(s._id),
          {
            total: s.total || 0,
            pending: s.pending || 0,
            approved: s.approved || 0,
            rejected: s.rejected || 0,
          },
        ])
      );
    }

    // Preload organizer names for secretary view
    let organizerMap = new Map();
    if (role !== "organizer") {
      const orgIds = Array.from(
        new Set(requests.map((r) => String(r.organizerId)))
      );
      if (orgIds.length) {
        const orgUsers = await User.find(
          { _id: { $in: orgIds }, deleted: { $ne: true } },
          { firstName: 1, lastName: 1, username: 1 }
        ).lean();
        organizerMap = new Map(
          orgUsers.map((u) => [
            String(u._id),
            [u.lastName, u.firstName].filter(Boolean).join(" ") ||
              u.username ||
              "",
          ])
        );
      }
    }

    res.json(
      requests.map((r) => {
        const stats = statsByReq.get(String(r._id)) || {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
        };
        const organizerName =
          role === "organizer"
            ? undefined
            : organizerMap.get(String(r.organizerId)) || "Ban tổ chức";
        return {
          id: String(r._id),
          description: r.description,
          status: r.status,
          createdAt: r.createdAt,
          organizerName,
          stats,
        };
      })
    );
  } catch (err) {
    console.error("scheduleRequest listMine error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.create = async (req, res) => {
  try {
    const user = req.session?.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const role = (user.roles && user.roles[0]) || user.role || "author";
    if (role !== "organizer" && role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const organizerId = user.userId;
    const { description } = req.body || {};
    if (!description || !String(description).trim()) {
      return res.status(400).json({ message: "Vui lòng nhập mô tả yêu cầu" });
    }

    const doc = await ScheduleRequest.create({
      organizerId,
      description: String(description).trim(),
      status: "pending",
    });

    // Notify all secretaries about new request
    try {
      const secretaries = await User.find(
        { role: "secretary", deleted: { $ne: true } },
        { _id: 1 }
      ).lean();
      if (secretaries.length) {
        const shortDesc =
          String(description).length > 120
            ? String(description).slice(0, 117) + "..."
            : String(description);
        const msg = `Ban tổ chức gửi yêu cầu soạn lịch trình: "${shortDesc}"`;
        const data = { requestId: String(doc._id) };
        const notis = secretaries.map((s) => ({
          userId: s._id,
          type: "schedule",
          message: msg,
          data,
        }));
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify secretaries on schedule request error:", e);
    }

    res.status(201).json({ id: String(doc._id) });
  } catch (err) {
    console.error("scheduleRequest create error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
