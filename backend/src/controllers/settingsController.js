const Setting = require("../models/Setting");
const path = require("path");

async function getMain() {
  let s = await Setting.findOne({ key: "main", deleted: { $ne: true } });
  if (!s) s = await Setting.create({ key: "main" });
  return s;
}

exports.getSettings = async (_req, res) => {
  try {
    const s = await getMain();
    res.json({
      conferenceName: s.conferenceName || "",
      theme: s.theme || "",
      date: s.date || null,
      conferenceStartDate: s.conferenceStartDate || s.date || null,
      conferenceEndDate: s.conferenceEndDate || null,
      location: s.location || "",
      description: s.description || "",
      deadlineSubmit: s.deadlineSubmit || null,
      deadlineReview: s.deadlineReview || null,
      deadlineRevision: s.deadlineRevision || null,
      deadlineNotification: s.deadlineNotification || null,
      deadlineRegistration: s.deadlineRegistration || null,
      speakers: Array.isArray(s.speakers) ? s.speakers : [],
      smtpHost: s.smtpHost || "",
      smtpPort: s.smtpPort || "",
      smtpUser: s.smtpUser || "",
      smtpPass: s.smtpPass ? "***" : "",
      news: Array.isArray(s.news) ? s.news : [],
      brochureUrl: s.brochureUrl || "",
      updatedAt: s.updatedAt,
    });
  } catch (err) {
    console.error("getSettings error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.uploadBrochure = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Không có file" });
    }
    const url = "/uploads/brochure/" + path.basename(req.file.path);
    const s = await getMain();
    s.brochureUrl = url;
    await s.save();
    res.json({ url });
  } catch (err) {
    console.error("uploadBrochure error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const s = await getMain();
    const {
      conferenceName,
      theme,
      date,
      conferenceStartDate,
      conferenceEndDate,
      location,
      description,
      deadlineSubmit,
      deadlineReview,
      deadlineRevision,
      deadlineNotification,
      deadlineRegistration,
      speakers,
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      news,
      brochureUrl,
    } = req.body || {};

    if (conferenceName !== undefined) s.conferenceName = conferenceName;
    if (theme !== undefined) s.theme = theme;
    if (conferenceStartDate !== undefined) {
      const d = conferenceStartDate ? new Date(conferenceStartDate) : null;
      s.conferenceStartDate = d;
      // keep legacy single date roughly in sync
      s.date = d;
    }
    if (conferenceEndDate !== undefined) {
      s.conferenceEndDate = conferenceEndDate ? new Date(conferenceEndDate) : null;
    }
    // Legacy field support: if admin still sends `date`, map it to start date when explicit start not provided
    if (date !== undefined && conferenceStartDate === undefined) {
      const d = date ? new Date(date) : null;
      s.date = d;
      if (!s.conferenceStartDate) {
        s.conferenceStartDate = d;
      }
    }
    if (location !== undefined) s.location = location;
    if (description !== undefined) s.description = description;
    if (deadlineSubmit !== undefined) s.deadlineSubmit = deadlineSubmit ? new Date(deadlineSubmit) : null;
    if (deadlineReview !== undefined) s.deadlineReview = deadlineReview ? new Date(deadlineReview) : null;
    if (deadlineRevision !== undefined) s.deadlineRevision = deadlineRevision ? new Date(deadlineRevision) : null;
    if (deadlineNotification !== undefined)
      s.deadlineNotification = deadlineNotification ? new Date(deadlineNotification) : null;
    if (deadlineRegistration !== undefined)
      s.deadlineRegistration = deadlineRegistration ? new Date(deadlineRegistration) : null;
    if (Array.isArray(speakers)) {
      s.speakers = speakers.map((sp) => ({
        name: sp.name || "",
        title: sp.title || "",
        topic: sp.topic || "",
        org: sp.org || "",
      }));
    }
    if (smtpHost !== undefined) s.smtpHost = smtpHost;
    if (smtpPort !== undefined) s.smtpPort = smtpPort;
    if (smtpUser !== undefined) s.smtpUser = smtpUser;
    if (smtpPass !== undefined && smtpPass !== "***") s.smtpPass = smtpPass; // skip mask
    if (Array.isArray(news)) s.news = news;
    if (brochureUrl !== undefined) s.brochureUrl = brochureUrl;

    await s.save();
    res.json({ message: "Saved", updatedAt: s.updatedAt });
  } catch (err) {
    console.error("updateSettings error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// (no public pages content endpoint in rollback)
// Public meta (read-only): expose basic event info and deadlines for public pages
exports.getPublicMeta = async (_req, res) => {
  try {
    const s = await getMain();
    res.json({
      conferenceName: s.conferenceName || "",
      theme: s.theme || "",
      date: s.date || null,
      conferenceStartDate: s.conferenceStartDate || s.date || null,
      conferenceEndDate: s.conferenceEndDate || null,
      location: s.location || "",
      description: s.description || "",
      deadlineSubmit: s.deadlineSubmit || null,
      deadlineReview: s.deadlineReview || null,
      deadlineRevision: s.deadlineRevision || null,
      deadlineNotification: s.deadlineNotification || null,
      deadlineRegistration: s.deadlineRegistration || null,
      speakers: Array.isArray(s.speakers) ? s.speakers : [],
      brochureUrl: s.brochureUrl || "",
      updatedAt: s.updatedAt,
    });
  } catch (err) {
    console.error("getPublicMeta error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
