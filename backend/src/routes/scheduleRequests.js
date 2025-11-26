const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/scheduleRequestController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer", "secretary"]));

router.get("/", ctrl.listMine);
router.post("/", ctrl.create);

module.exports = router;

