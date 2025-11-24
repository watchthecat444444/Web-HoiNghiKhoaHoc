const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema(
  {
    paperId: { type: mongoose.Schema.Types.ObjectId, ref: "Paper", required: true, index: true },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment" },
    score: { type: Number, min: 0, max: 10 },
    scores: { type: Object },
    comment: { type: String },
    recommendation: {
      type: String,
      enum: ["accept", "minor_revision", "major_revision", "reject"],
      required: true,
    },
    paperVersionIndex: { type: Number },
    submittedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

ReviewSchema.index({ paperId: 1, reviewerId: 1 });

module.exports = mongoose.model("Review", ReviewSchema);
