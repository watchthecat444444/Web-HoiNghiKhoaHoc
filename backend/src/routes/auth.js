const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");

router.get("/session", auth.session);
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.post("/google", auth.googleLogin);
router.post("/forgot-password", auth.forgotPassword);
router.post("/reset-password", auth.resetPassword);

module.exports = router;
