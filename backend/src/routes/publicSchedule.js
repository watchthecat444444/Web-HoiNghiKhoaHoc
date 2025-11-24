const express = require("express");
const ctrl = require("../controllers/scheduleController");

const router = express.Router();

// Public, read-only conference schedule
router.get("/", ctrl.publicList);

module.exports = router;

