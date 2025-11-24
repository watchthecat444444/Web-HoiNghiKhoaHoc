const express = require("express");
const Paper = require("../models/Paper");
const User = require("../models/User");

const router = express.Router();

// Public stats used on homepage (no auth required)
router.get("/", async (_req, res) => {
  try {
    const [papersAgg, usersAgg] = await Promise.all([
      Paper.aggregate([
        { $match: { deleted: { $ne: true } } },
        { $group: { _id: "$status", c: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: { deleted: { $ne: true } } },
        { $group: { _id: "$role", c: { $sum: 1 } } },
      ]),
    ]);

    const papersByStatus = Object.fromEntries(
      papersAgg.map((x) => [x._id || "unknown", x.c])
    );
    const usersByRole = Object.fromEntries(
      usersAgg.map((x) => [x._id || "author", x.c])
    );

    res.json({ papersByStatus, usersByRole });
  } catch (err) {
    console.error("public stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

