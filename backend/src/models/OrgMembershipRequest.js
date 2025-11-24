const mongoose = require("mongoose");

const OrgMembershipRequestSchema = new mongoose.Schema(
  {
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    organization: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
    decidedAt: { type: Date },
  },
  { versionKey: false }
);

module.exports = mongoose.model(
  "OrgMembershipRequest",
  OrgMembershipRequestSchema
);

