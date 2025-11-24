const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/organizerController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer"]))

router.get("/papers", ctrl.listAllPapers);
router.get("/papers/:id", ctrl.getPaperDetail);
router.get("/papers/:id/assignments", ctrl.listAssignmentsForPaper);
router.post("/papers/:id/assign", ctrl.assignReviewers);
router.get("/papers/:id/reviews", ctrl.listReviewsForPaper);
router.post("/papers/:id/decision", ctrl.setDecision);
router.get("/members/users", ctrl.listOrgUsers);
router.get("/members/requests", ctrl.listMyMembershipRequests);
router.post("/members/requests", ctrl.createMembershipRequest);
router.delete("/members/:userId", ctrl.removeMemberFromOrg);

module.exports = router;
