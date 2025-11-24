const mongoose = require("mongoose");

const PaperVersionSchema = new mongoose.Schema(
  {
    filePath: { type: String, required: true },
    originalName: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const PaperSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    abstract: { type: String },
    keywords: [{ type: String }],
    authors: [{ type: String }],
    topic: { type: String },
    status: {
      type: String,
      enum: ["pending", "under_review", "revision_requested", "accepted", "rejected"],
      default: "pending",
      index: true,
    },
    versions: { type: [PaperVersionSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { minimize: true }
);

PaperSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("Paper", PaperSchema);
