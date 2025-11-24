const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/reviewerController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["reviewer"]))

router.get("/assignments", ctrl.listMyAssignments);
router.get("/papers/:paperId", ctrl.getAssignedPaper);
router.post("/reviews", ctrl.submitReview);
router.get("/reviews/:assignmentId", ctrl.getMyReview);

module.exports = router;
