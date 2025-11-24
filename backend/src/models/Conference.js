const mongoose = require("mongoose");

const ConferenceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    theme: { type: String },
    startDate: { type: Date },
    endDate: { type: Date },
    location: { type: String },
    description: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

ConferenceSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("Conference", ConferenceSchema);
