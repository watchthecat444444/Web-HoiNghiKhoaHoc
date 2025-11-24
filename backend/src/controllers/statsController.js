const Paper = require("../models/Paper");
const User = require("../models/User");
const Assignment = require("../models/Assignment");

exports.papersByStatus = async (_req, res) => {
  try {
    const agg = await Paper.aggregate([
      { $match: { deleted: { $ne: true } } },
      { $group: { _id: "$status", c: { $sum: 1 } } },
    ]);
    const map = Object.fromEntries(agg.map((x) => [x._id || "unknown", x.c]));
    res.json(map);
  } catch (err) {
    console.error("papersByStatus error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.papersByTopic = async (_req, res) => {
  try {
    const agg = await Paper.aggregate([
      { $match: { deleted: { $ne: true } } },
      { $group: { _id: "$topic", c: { $sum: 1 } } },
      { $sort: { c: -1 } },
    ]);
    res.json(agg.map((x) => ({ topic: x._id || "Khác", count: x.c })));
  } catch (err) {
    console.error("papersByTopic error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.usersByRole = async (_req, res) => {
  try {
    const agg = await User.aggregate([
      { $match: { deleted: { $ne: true } } },
      { $group: { _id: "$role", c: { $sum: 1 } } },
    ]);
    const data = Object.fromEntries(agg.map((x) => [x._id || "author", x.c]));
    res.json(data);
  } catch (err) {
    console.error("usersByRole error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Export CSV: reviewer list with load
exports.exportReviewersCsv = async (_req, res) => {
  try {
    const reviewers = await User.find(
      { role: "reviewer", deleted: { $ne: true } },
      { firstName: 1, lastName: 1, username: 1, field: 1, expertise: 1, email: 1 }
    ).lean();

    const ids = reviewers.map((r) => r._id);
    const counts = await Assignment.aggregate([
      { $match: { reviewerId: { $in: ids } } },
      { $group: { _id: "$reviewerId", c: { $sum: 1 } } },
    ]);
    const cmap = new Map(counts.map((x) => [String(x._id), x.c]));

    const lines = [];
    lines.push("DANH SÁCH REVIEWER HỘI THẢO");
    lines.push("Ngày xuất: " + new Date().toLocaleString("vi-VN"));
    lines.push("");
    lines.push("Họ tên;Email;Chuyên môn;Bài đang phản biện");

    reviewers.forEach((r) => {
      const name = [r.lastName, r.firstName].filter(Boolean).join(" ") || r.username || "";
      const expertise = Array.isArray(r.expertise)
        ? r.expertise.join(", ")
        : (r.field || "");
      const cnt = cmap.get(String(r._id)) || 0;
      lines.push(`${name};${r.email || ""};${expertise};${cnt}`);
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="DanhSachReviewer.csv"');
    res.send("\uFEFF" + lines.join("\n"));
  } catch (err) {
    console.error("exportReviewersCsv error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Export csv
exports.exportCsv = async (_req, res) => {
  try {
    const [statusMap, topics] = await Promise.all([
      Paper.aggregate([{ $match: { deleted: { $ne: true } } }, { $group: { _id: "$status", c: { $sum: 1 } } }]),
      Paper.aggregate([{ $match: { deleted: { $ne: true } } }, { $group: { _id: "$topic", c: { $sum: 1 } } }, { $sort: { c: -1 } }]),
    ]);

    const viStatus = {
      pending: "Chờ xử lý",
      under_review: "Đang phản biện",
      revision_requested: "Yêu cầu sửa",
      accepted: "Chấp nhận",
      rejected: "Từ chối",
      unknown: "Khác",
    };

    const lines = [];
    lines.push("BẢNG THỐNG KÊ BÀI BÁO HỘI THẢO");
    lines.push("Ngày xuất: " + new Date().toLocaleString("vi-VN"));
    lines.push("");

    // Status table
    lines.push("Thống kê theo trạng thái");
    lines.push("Trạng thái;Số lượng");
    statusMap.forEach(s => {
      const key = s._id || "unknown";
      lines.push(`${viStatus[key] || "Khác"};${s.c}`);
    });

    lines.push("");

    // Topic table
    lines.push("Thống kê theo chủ đề");
    lines.push("Chủ đề;Số lượng");
    topics.forEach(t => {
      lines.push(`${t._id || "Khác"};${t.c}`);
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="ThongKeHoiThao.csv"');
    res.send("\uFEFF" + lines.join("\n")); // BOM for Unicode
  } catch (err) {
    console.error("exportCsv error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Export PDF summary using pdfkit
// Export PDF summary using pdfkit
exports.exportPdf = async (_req, res) => {
  try {
    const [statusMap, topics] = await Promise.all([
      Paper.aggregate([{ $match: { deleted: { $ne: true } } }, { $group: { _id: "$status", c: { $sum: 1 } } }]),
      Paper.aggregate([{ $match: { deleted: { $ne: true } } }, { $group: { _id: "$topic", c: { $sum: 1 } } }, { $sort: { c: -1 } }]),
    ]);

    const PDFDocument = require("pdfkit");
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="ThongKeBaoCaoHoiThao.pdf"');
    doc.pipe(res);

    // Load font Unicode (Noto Sans compatible)
    try {
      const path = require("path");
      const fs = require("fs");
      const fontPath = process.env.PDF_FONT_PATH || path.join(__dirname, "..", "..", "assets", "fonts", "NotoSans-Regular.ttf");
      if (fs.existsSync(fontPath)) doc.font(fontPath);
    } catch {}

    // Header
    doc.fontSize(18).text("BÁO CÁO THỐNG KÊ BÀI BÁO HỘI THẢO", { align: "center", underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text("Ngày xuất báo cáo: " + new Date().toLocaleString("vi-VN"));
    doc.moveDown(1.2);

    // Helper to draw table
    const drawTable = (headers, rows) => {
      const startX = 60;
      const tableWidth = 450;
      const col1W = 300,
        col2W = 100;
      let y = doc.y;

      // Header row
      doc.fontSize(11).fillColor("#000").text(headers[0], startX, y, { width: col1W });
      doc.text(headers[1], startX + col1W, y, { width: col2W, align: "right" });
      doc
        .moveTo(startX, y + 14)
        .lineTo(startX + tableWidth, y + 14)
        .stroke();
      y += 20;

      // Table rows
      rows.forEach((r) => {
        if (y > 780) {
          doc.addPage();
          y = 50;
        }
        doc.text(r[0], startX, y, { width: col1W });
        doc.text(r[1], startX + col1W, y, { width: col2W, align: "right" });
        y += 18;
      });

      doc.moveDown();
    };

    // Data processing
    const viStatus = {
      pending: "Chờ xử lý",
      under_review: "Đang phản biện",
      revision_requested: "Yêu cầu sửa",
      accepted: "Chấp nhận",
      rejected: "Từ chối",
      unknown: "Khác",
    };
    const statusRows = statusMap.map((s) => [viStatus[s._id] || "Khác", String(s.c)]);
    const topicRows = topics.map((t) => [t._id || "Khác", String(t.c)]);

    // Table 1: Status (Title left aligned)
    doc.fontSize(14).fillColor("#000").text("1. Thống kê theo trạng thái", { underline: true, align: "left" });
    doc.moveDown(0.6);
    drawTable(["Trạng thái", "Số lượng"], statusRows);

    // Table 2: Topics (Title left aligned)
    doc.fontSize(14).fillColor("#000").text("2. Thống kê theo chủ đề", { underline: true, align: "left" });
    doc.moveDown(0.6);
    drawTable(["Chủ đề", "Số lượng"], topicRows);

    doc.end();
  } catch (err) {
    console.error("exportPdf error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
