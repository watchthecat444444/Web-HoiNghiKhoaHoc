const mongoose = require("mongoose");

const ResearchFieldSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    deleted: { type: Boolean, default: false, index: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = mongoose.model("ResearchField", ResearchFieldSchema);

