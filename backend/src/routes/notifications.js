const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const ctrl = require("../controllers/notificationsController");

const router = express.Router();
router.use(requireAuth);

router.get("/", ctrl.listMine);
router.post("/read-all", ctrl.markAllRead);
router.post("/:id/read", ctrl.markRead);
router.delete("/:id", ctrl.remove);

module.exports = router;
