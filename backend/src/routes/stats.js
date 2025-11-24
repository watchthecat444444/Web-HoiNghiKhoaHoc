const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/statsController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer", "secretary", "admin"]));

router.get("/papers-by-status", ctrl.papersByStatus);
router.get("/papers-by-topic", ctrl.papersByTopic);
router.get("/users-by-role", ctrl.usersByRole);
router.get("/export.csv", ctrl.exportCsv);
router.get("/export.pdf", ctrl.exportPdf);
router.get("/reviewers.csv", ctrl.exportReviewersCsv);

module.exports = router;
