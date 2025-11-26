const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/scheduleController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["organizer", "secretary"]));

router.get("/", ctrl.list);
router.get("/accepted-papers", ctrl.acceptedPapers);
router.get("/by-request/:requestId", ctrl.listByRequest || ((_req, res) => res.status(404).json({ message: "Not implemented" })));
router.post("/", ctrl.create);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);
router.get("/export.csv", ctrl.exportCsv);

module.exports = router;
