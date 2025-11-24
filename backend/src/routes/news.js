const express = require("express");
const ctrl = require("../controllers/newsController");

const router = express.Router();

router.get("/", ctrl.listPublic);
router.get("/:id", ctrl.getPublic);

module.exports = router;

