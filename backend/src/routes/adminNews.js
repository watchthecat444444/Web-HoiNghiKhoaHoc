const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/adminNewsController");

const router = express.Router();
router.use(requireAuth);

// upload storage for news covers
const uploadDir = path.join(process.cwd(), "uploads", "news");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, "_");
    const unique = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    cb(null, `${base}-${unique}${ext}`);
  },
});
const upload = multer({ storage });

// Read/list: admin, organizer, secretary
router.get("/", requireRole(["admin", "organizer", "secretary"]), ctrl.list);
router.get("/:id", requireRole(["admin", "organizer", "secretary"]), ctrl.get);
// Create/update: admin, organizer, secretary (controller enforces publish restriction)
router.post("/", requireRole(["admin", "organizer", "secretary"]), upload.single('coverFile'), ctrl.create);
router.put("/:id", requireRole(["admin", "organizer", "secretary"]), upload.single('coverFile'), ctrl.update);
// Delete/hide: admin only
router.delete("/:id", requireRole(["admin"]), ctrl.remove);
// Unhide: admin only
router.post("/:id/unhide", requireRole(["admin"]), ctrl.unhide);

// Upload content image for blocks (returns { url })
router.post("/upload", requireRole(["admin", "organizer", "secretary"]), upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Không có file' });
    const url = "/uploads/news/" + path.basename(req.file.path);
    res.json({ url });
  } catch (e) {
    console.error('admin news upload error:', e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
