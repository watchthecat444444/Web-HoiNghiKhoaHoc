const mongoose = require("mongoose");

const AssignmentSchema = new mongoose.Schema(
  {
    paperId: { type: mongoose.Schema.Types.ObjectId, ref: "Paper", required: true, index: true },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: ["assigned", "accepted", "declined", "submitted", "completed"],
      default: "assigned",
      index: true,
    },
    deadline: { type: Date },
    note: { type: String },
    assignedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

AssignmentSchema.index({ paperId: 1, reviewerId: 1 }, { unique: true });

module.exports = mongoose.model("Assignment", AssignmentSchema);
