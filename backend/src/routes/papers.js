const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/papersController");

const router = express.Router();

// ensure upload directory exists
const uploadDir = path.join(process.cwd(), "uploads", "papers");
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

router.use(requireAuth);
router.use(requireRole(["author", "organizer", "reviewer"]));

router.get("/mine", ctrl.listMine);
router.get("/:id", ctrl.getOne);
router.post("/", upload.single("file"), ctrl.create);
router.post("/:id/revisions", upload.single("file"), ctrl.addRevision);

module.exports = router;
