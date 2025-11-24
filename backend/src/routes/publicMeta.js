const express = require("express");
const { getPublicMeta } = require("../controllers/settingsController");

const router = express.Router();

router.get("/meta", getPublicMeta);

module.exports = router;

