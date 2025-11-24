const User = require("../models/User");
const Organization = require("../models/Organization");
const ResearchField = require("../models/ResearchField");
const OrgMembershipRequest = require("../models/OrgMembershipRequest");
const Notification = require("../models/Notification");

exports.listUsers = async (_req, res) => {
  try {
    const users = await User.find(
      { deleted: { $ne: true } },
      {
        username: 1,
        email: 1,
        firstName: 1,
        lastName: 1,
        role: 1,
        organization: 1,
        field: 1,
        createdAt: 1,
      }
    )
      .sort({ createdAt: -1 })
      .lean();
    res.json(users.map((u) => ({
      id: String(u._id),
      name: [u.lastName, u.firstName].filter(Boolean).join(" ") || u.username,
      email: u.email || "",
      role: u.role || "author",
      organization: u.organization || "",
      field: u.field || "",
      createdAt: u.createdAt,
    })));
  } catch (err) {
    console.error("listUsers error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUser = async (req, res) => {
  try {
    const u = await User.findOne(
      { _id: req.params.id, deleted: { $ne: true } },
      {
        username: 1,
        email: 1,
        firstName: 1,
        lastName: 1,
        role: 1,
        phone: 1,
        organization: 1,
        field: 1,
        expertise: 1,
        bio: 1,
        createdAt: 1,
      }
    ).lean();
    if (!u) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({
      id: String(u._id),
      username: u.username,
      email: u.email || "",
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      role: u.role || "author",
      phone: u.phone || "",
      organization: u.organization || "",
      field: u.field || "",
      expertise: Array.isArray(u.expertise) ? u.expertise : [],
      bio: u.bio || "",
      createdAt: u.createdAt || null,
    });
  } catch (err) {
    console.error("getUser error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body || {};
    if (!role || !["author", "reviewer", "secretary", "organizer", "admin"].includes(role)) return res.status(400).json({ message: "Vai trò không hợp lệ" });
    const u = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!u) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({ message: "Cập nhật vai trò thành công", role: u.role });
  } catch (err) {
    console.error("updateUserRole error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, { deleted: true }, { new: true });
    if (!u) return res.status(404).json({ message: "Không tìm thấy" });
    res.json({ message: "Đã xoá (ẩn) người dùng" });
  } catch (err) {
    console.error("deleteUser error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listOrganizations = async (_req, res) => {
  try {
    const items = await Organization.find({ deleted: { $ne: true } })
      .sort({ name: 1 })
      .lean();
    res.json(items.map((o) => ({ id: String(o._id), name: o.name })));
  } catch (err) {
    console.error("listOrganizations error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createOrganization = async (req, res) => {
  try {
    let { name } = req.body || {};
    name = (name || "").trim();
    if (!name) return res.status(400).json({ message: "Tên tổ chức không được để trống" });

    let org = await Organization.findOne({ name });
    if (org && org.deleted) {
      org.deleted = false;
      await org.save();
    }
    if (!org) {
      org = await Organization.create({ name });
    }
    res.status(201).json({ id: String(org._id), name: org.name });
  } catch (err) {
    console.error("createOrganization error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listFields = async (_req, res) => {
  try {
    const items = await ResearchField.find({ deleted: { $ne: true } })
      .sort({ name: 1 })
      .lean();
    res.json(items.map((f) => ({ id: String(f._id), name: f.name })));
  } catch (err) {
    console.error("listFields error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createField = async (req, res) => {
  try {
    let { name } = req.body || {};
    name = (name || "").trim();
    if (!name) return res.status(400).json({ message: "Tên ngành nghiên cứu không được để trống" });

    let field = await ResearchField.findOne({ name });
    if (field && field.deleted) {
      field.deleted = false;
      await field.save();
    }
    if (!field) {
      field = await ResearchField.create({ name });
    }
    res.status(201).json({ id: String(field._id), name: field.name });
  } catch (err) {
    console.error("createField error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listMembershipRequests = async (_req, res) => {
  try {
    const reqs = await OrgMembershipRequest.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .lean();

    const organizerIds = reqs.map((r) => r.organizerId);
    const userIds = reqs.map((r) => r.userId);
    const users = await User.find(
      { _id: { $in: [...organizerIds, ...userIds] } },
      { firstName: 1, lastName: 1, username: 1, email: 1, role: 1 }
    ).lean();
    const umap = new Map(users.map((u) => [String(u._id), u]));

    const toName = (u) =>
      [u?.lastName, u?.firstName].filter(Boolean).join(" ") ||
      u?.username ||
      "";

    res.json(
      reqs.map((r) => {
        const orgUser = umap.get(String(r.organizerId));
        const target = umap.get(String(r.userId));
        return {
          id: String(r._id),
          organizerId: String(r.organizerId),
          organizerName: toName(orgUser),
          userId: String(r.userId),
          userName: toName(target),
          userEmail: target?.email || "",
          userRole: target?.role || "",
          organization: r.organization,
          status: r.status,
          createdAt: r.createdAt,
        };
      })
    );
  } catch (err) {
    console.error("listMembershipRequests error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.decideMembershipRequest = async (req, res) => {
  try {
    const { decision } = req.body || {};
    if (!decision || !["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ message: "Quyết định không hợp lệ" });
    }

    const r = await OrgMembershipRequest.findOne({
      _id: req.params.id,
      status: "pending",
    });
    if (!r) return res.status(404).json({ message: "Không tìm thấy yêu cầu" });

    r.status = decision;
    r.decidedAt = new Date();
    await r.save();

    const [organizer, target] = await Promise.all([
      User.findOne(
        { _id: r.organizerId, deleted: { $ne: true } },
        { firstName: 1, lastName: 1, username: 1 }
      ).lean(),
      User.findOne(
        { _id: r.userId, deleted: { $ne: true } },
        { firstName: 1, lastName: 1, username: 1, organization: 1 }
      ),
    ]);

    const nameOf = (u) =>
      [u?.lastName, u?.firstName].filter(Boolean).join(" ") ||
      u?.username ||
      "";

    // Nếu duyệt: cập nhật tổ chức cho user
    if (decision === "approved" && target) {
      target.organization = r.organization || "";
      await target.save();
    }

    // Gửi thông báo cho organizer và user
    try {
      const baseData = {
        requestId: String(r._id),
        userId: String(r.userId),
        organizerId: String(r.organizerId),
        organization: r.organization,
        decision,
      };
      const notis = [];
      if (organizer) {
        notis.push({
          userId: r.organizerId,
          type: "system",
          message:
            decision === "approved"
              ? `Yêu cầu thêm thành viên "${nameOf(target)}" vào tổ chức "${r.organization}" đã được duyệt.`
              : `Yêu cầu thêm thành viên "${nameOf(target)}" vào tổ chức "${r.organization}" đã bị từ chối.`,
          data: baseData,
        });
      }
      if (target) {
        notis.push({
          userId: r.userId,
          type: "general",
          message:
            decision === "approved"
              ? `Bạn đã được thêm vào tổ chức "${r.organization}".`
              : `Yêu cầu thêm bạn vào tổ chức "${r.organization}" đã bị từ chối.`,
          data: baseData,
        });
      }
      if (notis.length) {
        await Notification.insertMany(notis);
      }
    } catch (e) {
      console.error("notify on membership decision error:", e);
    }

    res.json({ message: "Đã cập nhật yêu cầu", status: r.status });
  } catch (err) {
    console.error("decideMembershipRequest error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateUserMeta = async (req, res) => {
  try {
    const { organization, field } = req.body || {};
    const u = await User.findOne({ _id: req.params.id, deleted: { $ne: true } });
    if (!u) return res.status(404).json({ message: "Không tìm thấy" });

    if (organization !== undefined) u.organization = organization || "";
    if (field !== undefined) u.field = field || "";

    await u.save();
    res.json({
      id: String(u._id),
      organization: u.organization || "",
      field: u.field || "",
    });
  } catch (err) {
    console.error("updateUserMeta error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
