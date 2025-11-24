const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const me = require("../controllers/meController");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

router.use(requireAuth);
router.get("/", me.getMe);
router.put("/", me.updateMe);
router.post("/password", me.changePassword);

// Avatar upload
const uploadDir = path.join(process.cwd(), "uploads", "avatars");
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
router.post("/avatar", upload.single("avatar"), me.uploadAvatar);
router.delete("/avatar", me.removeAvatar);

module.exports = router;
