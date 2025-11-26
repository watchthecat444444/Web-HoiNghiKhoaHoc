const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const authRoutes = require("./src/routes/auth");
const paperRoutes = require("./src/routes/papers");
const meRoutes = require("./src/routes/me");
const reviewerRoutes = require("./src/routes/reviewer");
const organizerRoutes = require("./src/routes/organizer");
const scheduleRoutes = require("./src/routes/schedule");
const scheduleRequestRoutes = require("./src/routes/scheduleRequests");
const notificationsRoutes = require("./src/routes/notifications");
const newsRoutes = require("./src/routes/news");
const adminNewsRoutes = require("./src/routes/adminNews");
const adminRoutes = require("./src/routes/admin");
const publicMetaRoutes = require("./src/routes/publicMeta");
const publicStatsRoutes = require("./src/routes/publicStats");
const publicScheduleRoutes = require("./src/routes/publicSchedule");
const settingsRoutes = require("./src/routes/settings");
const statsRoutes = require("./src/routes/stats");
const documentsRoutes = require("./src/routes/documents");
const authSessionMiddleware = require("./src/middlewares/authSessionMiddleware");

const app = express();

// Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.set("trust proxy", 1);

// CORS (place before sessions to ensure preflight/headers are set)
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
  : undefined;
app.use(
  cors({
    // If CORS_ORIGIN provided, use list; otherwise reflect request origin
    origin: corsOrigins && corsOrigins.length > 0 ? corsOrigins : true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

// Sessions
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
    }),
    cookie: {
      maxAge: 60 * 60 * 1000,
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: process.env.COOKIE_SAMESITE || "Lax",
    },
  })
);

// Attach req.user from session
app.use(authSessionMiddleware);

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/papers", paperRoutes);
app.use("/api/me", meRoutes);
app.use("/api/reviewer", reviewerRoutes);
app.use("/api/organizer", organizerRoutes);
app.use("/api/schedule", scheduleRoutes);
app.use("/api/schedule-requests", scheduleRequestRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/admin/news", adminNewsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/public", publicMetaRoutes);
app.use("/api/public/stats", publicStatsRoutes);
app.use("/api/public/schedule", publicScheduleRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/documents", documentsRoutes);

// Force-download helper for public files (e.g., markdown)
app.get("/downloads/public/:file", (req, res) => {
  const safe = path.basename(req.params.file || "");
  if (!safe) return res.status(400).send("Invalid file");
  const full = path.join(__dirname, "uploads", "public", safe);
  res.download(full, safe, (err) => {
    if (err) {
      if (!res.headersSent) res.sendStatus(err.code === 'ENOENT' ? 404 : 500);
    }
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend listening on :${PORT}`));
