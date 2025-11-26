const PDFDocument = require("pdfkit");
const path = require("path");
const Setting = require("../models/Setting");
const { sendMail } = require("../utils/mailer");
const DocumentLog = require("../models/DocumentLog");

async function getEventSettings() {
  const s = await Setting.findOne({ key: "main" }).lean();
  return {
    conferenceName: s?.conferenceName || "Hội nghị Khoa học",
    date: s?.date ? new Date(s.date) : null,
    location: s?.location || "",
    theme: s?.theme || "",
  };
}

function formatDateVi(d) {
  if (!d) return "(cập nhật sau)";
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    }).format(d);
  } catch {
    return d.toLocaleDateString('vi-VN');
  }
}

function viRole(role) {
  const map = {
    speaker: "Diễn giả",
    author: "Tác giả báo cáo",
    reviewer: "Phản biện viên",
    attendee: "Người tham dự",
    guest: "Khách mời",
  };
  return map[role] || role;
}

function safeFilename(name, fallback) {
  try {
    const base = (name && String(name).trim()) || fallback || "document";
    // Loại bỏ dấu tiếng Việt và ký tự unicode kết hợp
    const normalized = base.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    // Chỉ giữ lại ký tự an toàn cho header: chữ, số, gạch ngang, gạch dưới, chấm
    const safe = normalized.replace(/[^a-zA-Z0-9._-]/g, "_");
    return safe || (fallback || "document");
  } catch {
    return fallback || "document";
  }
}

function pipePdf(res, filename, draw) {
  res.setHeader("Content-Type", "application/pdf");
  const safeName = safeFilename(filename, "document.pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  // Use a single configured Unicode font for Vietnamese
  const FONT_PATH = process.env.PDF_FONT_PATH || path.join(__dirname, "..", "..", "assets", "fonts", "NotoSans-Regular.ttf");
  try { doc.font(FONT_PATH); } catch (e) { console.warn("PDF font load failed:", e?.message || e); }
  doc.on("error", (e) => console.error("PDF error:", e));
  doc.on("pageAdded", () => {});
  doc.pipe(res);
  draw(doc);
  doc.end();
}


// Giay moi
exports.invitation = async (req, res) => {
  try {
    const { name = "", role = "guest" } = req.body || {};
    const ev = await getEventSettings();

    // Ghi log tạo PDF giấy mời
    try {
      const sessionUser = req.session?.user;
      await DocumentLog.create({
        userId: sessionUser?.userId || undefined,
        username: sessionUser?.username || undefined,
        type: "invitation",
        action: "pdf",
        name,
        role,
      });
    } catch (e) {
      console.error("documentLog invitation pdf error:", e);
    }

    pipePdf(res, `invitation-${name || "guest"}.pdf`, (doc) => {
      doc.fontSize(20).text(ev.conferenceName, { align: "center" });
      if (ev.theme) doc.moveDown(0.5).fontSize(12).text(`Chủ đề: ${ev.theme}`, { align: "center" });
      doc.moveDown(2).fontSize(28).text("GIẤY MỜI", { align: "center" });
      doc.moveDown(2).fontSize(14).text(`Kính mời Ông/Bà: ${name}`, { align: "center" });
      doc.moveDown(1).fontSize(12).text(`Vai trò: ${viRole(role)}`, { align: "center" });
      doc.moveDown(2).fontSize(12).text(`Thời gian: ${formatDateVi(ev.date)}`, { align: "center" });
      doc.moveDown(1).fontSize(12).text(`Địa điểm: ${ev.location || "(cập nhật sau)"}`, { align: "center" });
      doc.moveDown(3).fontSize(10).text("Rất hân hạnh được đón tiếp!", { align: "center" });
    });
  } catch (err) {
    console.error("invitation pdf error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Gửi giấy mời qua email (nội dung tương đương PDF, không đính kèm file)
exports.invitationEmail = async (req, res) => {
  try {
    const { name = "", role = "guest", email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: "Vui lòng nhập email người nhận" });
    }
    const ev = await getEventSettings();
    const evDateText = formatDateVi(ev.date);
    const roleText = viRole(role);
    const subject = `Giấy mời tham dự: ${ev.conferenceName}`;

    const text = `
Kính gửi Ông/Bà ${name || ""},

Ban tổ chức trân trọng kính mời Quý vị tham dự ${ev.conferenceName}.

Vai trò: ${roleText}
Thời gian: ${evDateText}
Địa điểm: ${ev.location || "(cập nhật sau)"}

Rất hân hạnh được đón tiếp!

Trân trọng,
Ban Tổ Chức
`.trim();

    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111;background:#f5f7fb;padding:24px">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
          <div style="background:linear-gradient(135deg,#0ea5a4,#2563eb);padding:18px 24px;color:#fff">
            <h1 style="margin:0;font-size:20px;font-weight:700;">${ev.conferenceName}</h1>
            ${ev.theme ? `<p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Chủ đề: ${ev.theme}</p>` : ""}
          </div>
          <div style="padding:24px 24px 8px;font-size:14px;color:#111">
            <p style="margin:0 0 12px;">Kính gửi Ông/Bà <strong>${name || ""}</strong>,</p>
            <p style="margin:0 0 12px;">
              Ban Tổ Chức trân trọng kính mời Quý vị tham dự
              <strong>${ev.conferenceName}</strong>.
            </p>
            <div style="margin:16px 0;padding:12px 14px;border-radius:10px;background:#f1f5f9;border:1px solid #e2e8f0;">
              <p style="margin:0 0 6px;"><strong>Vai trò:</strong> ${roleText}</p>
              <p style="margin:0 0 6px;"><strong>Thời gian:</strong> ${evDateText}</p>
              <p style="margin:0;"><strong>Địa điểm:</strong> ${ev.location || "(cập nhật sau)"}</p>
            </div>
            <p style="margin:12px 0 0;">Rất hân hạnh được đón tiếp Quý vị tại hội nghị.</p>
          </div>
          <div style="padding:16px 24px 20px;font-size:13px;color:#4b5563;border-top:1px solid #e5e7eb">
            <p style="margin:0 0 8px;">Trân trọng,</p>
            <p style="margin:0;font-weight:600;">Ban Tổ Chức</p>
          </div>
        </div>
      </div>
    `;

    await sendMail(email, subject, text, html);

    // Ghi log gửi email giấy mời
    try {
      const sessionUser = req.session?.user;
      await DocumentLog.create({
        userId: sessionUser?.userId || undefined,
        username: sessionUser?.username || undefined,
        type: "invitation",
        action: "email",
        name,
        role,
        email,
      });
    } catch (e) {
      console.error("documentLog invitation email error:", e);
    }

    res.json({ message: "Đã gửi email giấy mời" });
  } catch (err) {
    console.error("invitationEmail error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.certificate = async (req, res) => {
  try {
    const { name = "", role = "attendee" } = req.body || {};
    const ev = await getEventSettings();

    // Ghi log tạo PDF giấy chứng nhận
    try {
      const sessionUser = req.session?.user;
      await DocumentLog.create({
        userId: sessionUser?.userId || undefined,
        username: sessionUser?.username || undefined,
        type: "certificate",
        action: "pdf",
        name,
        role,
      });
    } catch (e) {
      console.error("documentLog certificate pdf error:", e);
    }

    pipePdf(res, `certificate-${name || role}.pdf`, (doc) => {
      doc.fontSize(20).text(ev.conferenceName, { align: "center" });
      doc.moveDown(2).fontSize(28).text("GIẤY CHỨNG NHẬN", { align: "center" });
      doc.moveDown(2).fontSize(14).text(`Chứng nhận: ${name}`, { align: "center" });
      doc.moveDown(1).fontSize(12).text(`Đã tham dự với vai trò: ${viRole(role)}`, { align: "center" });
      doc.moveDown(2).fontSize(12).text(`Ngày cấp: ${formatDateVi(new Date())}`, { align: "center" });
      doc.moveDown(3).fontSize(10).text("Ban Tổ Chức", { align: "center" });
    });
  } catch (err) {
    console.error("certificate pdf error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Lịch sử tạo / gửi giấy mời & chứng nhận
exports.history = async (_req, res) => {
  try {
    const items = await DocumentLog.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(
      items.map((d) => ({
        id: String(d._id),
        type: d.type,
        action: d.action,
        name: d.name || "",
        role: d.role || "",
        email: d.email || "",
        username: d.username || "",
        createdAt: d.createdAt,
      }))
    );
  } catch (err) {
    console.error("documentLog history error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
