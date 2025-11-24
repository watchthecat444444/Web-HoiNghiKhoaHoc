const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const User = require("../models/User");

exports.getMe = async (req, res) => {
  try {
    const id = req.session?.user?.userId;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    const u = await User.findById(id).lean();
    if (!u) return res.status(404).json({ message: "User not found" });
    let { _id, username, firstName, lastName, email, phone, organization, field, role, googleId, avatar } = u;
    // Derive firstName/lastName from legacy 'name' if present in DB
    const legacyName = u.name;
    if ((!firstName || !lastName) && legacyName) {
      const parts = String(legacyName).trim().split(/\s+/);
      if (parts.length) {
        firstName = firstName || parts[parts.length - 1];
        lastName = lastName || parts.slice(0, -1).join(" ");
      }
    }
    return res.json({
      user: { id: String(_id), username, firstName, lastName, email, phone, organization, field, role, avatar, provider: googleId ? "google" : "local" },
    });
  } catch (err) {
    console.error("getMe error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.updateMe = async (req, res) => {
  try {
    const id = req.session?.user?.userId;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    const { firstName, lastName, email, phone, organization, field, avatar } = req.body || {};
    const update = {};
    if (typeof firstName !== "undefined") update.firstName = firstName;
    if (typeof lastName !== "undefined") update.lastName = lastName;
    if (typeof email !== "undefined") update.email = email;
    if (typeof phone !== "undefined") update.phone = phone;
    if (typeof organization !== "undefined") update.organization = organization;
    if (typeof field !== "undefined") update.field = field;
    if (typeof avatar !== "undefined") update.avatar = avatar;

    const user = await User.findByIdAndUpdate(id, update, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ message: "Cập nhật hồ sơ thành công" });
  } catch (err) {
    console.error("updateMe error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const id = req.session?.user?.userId;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) return res.status(400).json({ message: "Thiếu mật khẩu" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });

    user.password = newPassword; // will be hashed by pre-save hook
    await user.save();
    return res.json({ message: "Đổi mật khẩu thành công" });
  } catch (err) {
    console.error("changePassword error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    const id = req.session?.user?.userId;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    if (!req.file) return res.status(400).json({ message: "Thiếu file ảnh" });
    // Build public URL path
    const rel = `/uploads/avatars/${req.file.filename}`;
    await User.findByIdAndUpdate(id, { avatar: rel });
    return res.json({ message: "Tải ảnh thành công", avatar: rel });
  } catch (err) {
    console.error("uploadAvatar error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.removeAvatar = async (req, res) => {
  try {
    const id = req.session?.user?.userId;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    const user = await User.findById(id).lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    const current = user.avatar;
    await User.findByIdAndUpdate(id, { $unset: { avatar: 1 } });
    if (current && typeof current === 'string' && current.startsWith('/uploads/avatars/')) {
      const abs = path.join(process.cwd(), current.replace(/^\//, ''));
      fs.unlink(abs, () => {});
    }
    return res.json({ message: "Xoá ảnh thành công" });
  } catch (err) {
    console.error("removeAvatar error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
