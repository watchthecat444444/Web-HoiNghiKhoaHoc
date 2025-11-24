const PDFDocument = require("pdfkit");
const path = require("path");
const Setting = require("../models/Setting");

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

exports.certificate = async (req, res) => {
  try {
    const { name = "", role = "attendee" } = req.body || {};
    const ev = await getEventSettings();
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
