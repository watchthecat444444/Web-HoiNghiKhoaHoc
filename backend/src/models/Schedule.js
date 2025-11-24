const mongoose = require("mongoose");

const ScheduleSchema = new mongoose.Schema(
  {
    // Optional link to specific paper; for generic sessions, can be omitted
    paperId: { type: mongoose.Schema.Types.ObjectId, ref: "Paper", index: true },
    // Generic title for the session (keynote, phiên báo cáo, hoạt động...)
    title: { type: String },
    presenterName: { type: String },
    room: { type: String },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Schedule", ScheduleSchema);
