const mongoose = require("mongoose");

const SettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    // Conference info
    conferenceName: { type: String },
    theme: { type: String },
    // Backwards-compat single date; keep but prefer start/end fields
    date: { type: Date },
    conferenceStartDate: { type: Date },
    conferenceEndDate: { type: Date },
    location: { type: String },
    description: { type: String },
    // Deadlines
    deadlineSubmit: { type: Date },
    deadlineReview: { type: Date },
    deadlineRevision: { type: Date },
    deadlineNotification: { type: Date },
    deadlineRegistration: { type: Date },
    // Keynote speakers
    speakers: [
      {
        name: { type: String },
        title: { type: String },
        topic: { type: String },
        org: { type: String },
      },
    ],
    // Email SMTP (stored minimally; avoid saving secrets in plaintext in production)
    smtpHost: { type: String },
    smtpPort: { type: String },
    smtpUser: { type: String },
    smtpPass: { type: String },
    // News items (legacy, not used for main news system)
    news: [{ type: String }],
    // Public resources
    brochureUrl: { type: String },
    // (rollback) no extra public pages content fields
    updatedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

SettingSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("Setting", SettingSchema);
