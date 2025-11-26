const mongoose = require("mongoose");

const ScheduleSchema = new mongoose.Schema(
  {
    // Optional link to specific paper; for generic sessions, can be omitted
    paperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paper",
      index: true,
    },
    // Optional link to high-level schedule request from organizer
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ScheduleRequest",
      index: true,
    },
    // Generic title for the session (keynote, phiên báo cáo, hoạt động...)
    title: { type: String },
    presenterName: { type: String },
    room: { type: String },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    note: { type: String },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    createdAt: { type: Date, default: Date.now },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Schedule", ScheduleSchema);
