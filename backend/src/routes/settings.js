const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/settingsController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer", "admin"]));

// brochure upload storage
const brochureDir = path.join(process.cwd(), "uploads", "brochure");
fs.mkdirSync(brochureDir, { recursive: true });
const brochureStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, brochureDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, "_");
    const unique = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    cb(null, `${base}-${unique}${ext}`);
  },
});
const brochureUpload = multer({ storage: brochureStorage });

router.get("/", ctrl.getSettings);
router.put("/", ctrl.updateSettings);
router.post("/brochure", brochureUpload.single("file"), ctrl.uploadBrochure);

module.exports = router;
