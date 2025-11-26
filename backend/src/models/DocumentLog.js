const mongoose = require("mongoose");

const DocumentLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    username: { type: String, trim: true },
    type: { type: String, enum: ["invitation", "certificate"], index: true },
    action: { type: String, enum: ["pdf", "email"], index: true },
    name: { type: String, trim: true },
    role: { type: String, trim: true },
    email: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("DocumentLog", DocumentLogSchema);

