const nodemailer = require("nodemailer");

async function sendMail(to, subject, text, html) {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT || 587);
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const service = process.env.MAIL_SERVICE; // e.g., 'Gmail'

  let transporter = null;

  if (user && pass && !host) {
    transporter = nodemailer.createTransport({ service: service || "Gmail", auth: { user, pass } });
  } else if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: String(port) === "465",
      auth: { user, pass },
    });
  }

  if (!transporter) {
    console.log("[MAIL disabled]", { to, subject, text, html });
    return;
  }

  await transporter.sendMail({ from: user, to, subject, text, html });
}

module.exports = { sendMail };

