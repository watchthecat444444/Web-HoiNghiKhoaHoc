const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/documentsController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer", "secretary", "admin"]));

router.post("/invitation", ctrl.invitation);
router.post("/invitation/email", ctrl.invitationEmail);
router.post("/certificate", ctrl.certificate);
router.get("/history", ctrl.history);

module.exports = router;
