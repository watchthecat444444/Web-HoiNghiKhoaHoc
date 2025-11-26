const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const { OAuth2Client } = require("google-auth-library");
const { sendMail } = require("../utils/mailer");

exports.register = async (req, res) => {
  try {
    const { username, password, email, firstName, lastName } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: "Thiếu username hoặc password" });
    }

    const existed = await User.findOne({ username });
    if (existed) {
      return res.status(400).json({ message: "Người dùng đã tồn tại" });
    }

    const user = new User({
      username,
      password,
      email,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
    });
    await user.save();

    // Tự động đăng nhập sau khi tạo tài khoản
    req.session.user = {
      userId: user._id.toString(),
      username: user.username,
      roles: [user.role],
    };

    return res.status(201).json({
      message: "Tạo tài khoản thành công",
      user: req.session.user,
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Thiếu username hoặc password" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: "Người dùng không tồn tại" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(400).json({ message: "Sai mật khẩu" });
    }

    req.session.user = { userId: user._id.toString(), username: user.username, roles: [user.role] };
    return res.json({ message: "Đăng nhập thành công" });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Lỗi đăng xuất" });
    res.clearCookie("connect.sid");
    return res.json({ message: "Đăng xuất thành công" });
  });
};

exports.session = (req, res) => {
  if (req.session?.user) return res.json({ user: req.session.user });
  return res.status(401).json({ message: "Chưa đăng nhập" });
};

exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body || {};
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return res.status(400).json({ message: "GOOGLE_CLIENT_ID missing" });
    if (!idToken) return res.status(400).json({ message: "Thiếu idToken" });

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken, audience: clientId });
    const payload = ticket.getPayload();
    if (!payload?.email) return res.status(400).json({ message: "Invalid token" });

    // Find by googleId or email
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });
    if (!user) {
      // create user with placeholder password (will be hashed by pre-save)
      user = new User({
        username: payload.email,
        email: payload.email,
        password: Math.random().toString(36).slice(2) + "_google",
        googleId: payload.sub,
        role: "author",
        firstName: payload.given_name || undefined,
        lastName: payload.family_name || undefined,
      });
      await user.save();
    } else {
      let changed = false;
      if (!user.googleId) { user.googleId = payload.sub; changed = true; }
      // If missing names, fill from Google payload
      if (!user.firstName && payload.given_name) { user.firstName = payload.given_name; changed = true; }
      if (!user.lastName && payload.family_name) { user.lastName = payload.family_name; changed = true; }
      if (changed) await user.save();
    }

    req.session.user = {
      userId: user._id.toString(),
      username: user.username,
      roles: [user.role],
    };

    return res.json({ message: "Đăng nhập Google thành công", user: req.session.user });
  } catch (err) {
    console.error("Google login error:", err);
    return res.status(400).json({ message: err?.message || "Google login failed" });
  }
};

// Request password reset via email
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "Thiếu email" });

    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "Email không tồn tại" });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashed = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetPasswordToken = hashed;
    user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
    await user.save();

    const base = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${base}/reset-password?token=${rawToken}`;

    const subject = "Đặt lại mật khẩu - Hội Nghị Khoa Học";
    const text = `Bạn hoặc ai đó đã yêu cầu đặt lại mật khẩu cho tài khoản ${user.username}.
Truy cập liên kết sau để đặt lại mật khẩu (hiệu lực 30 phút):
${resetUrl}

Nếu bạn không yêu cầu, vui lòng bỏ qua email này.`;
    const html = `
      <div style="font-family:Arial, sans-serif;line-height:1.6;color:#111">
        <h2>Đặt lại mật khẩu</h2>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <b>${user.username}</b>.</p>
        <p>Nhấn vào nút bên dưới để đặt lại mật khẩu (hiệu lực 30 phút):</p>
        <p><a href="${resetUrl}" style="display:inline-block;padding:10px 16px;background:#0ea5a4;color:#fff;text-decoration:none;border-radius:8px">Đặt lại mật khẩu</a></p>
        <p>Nếu nút không hoạt động, hãy sao chép liên kết sau vào trình duyệt:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <hr/>
        <small>Đây là email tự động, vui lòng không trả lời.</small>
      </div>`;

    await sendMail(user.email, subject, text, html);

    return res.json({ message: "Hướng dẫn đặt lại mật khẩu đã được gửi qua Email" });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// Confirm password reset
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) return res.status(400).json({ message: "Thiếu token hoặc mật khẩu" });

    const hashed = crypto.createHash("sha256").update(String(token)).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "Token không hợp lệ hoặc đã hết hạn" });

    user.password = password; // will be hashed by pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ message: "Lỗi máy chủ" });
  }
};
