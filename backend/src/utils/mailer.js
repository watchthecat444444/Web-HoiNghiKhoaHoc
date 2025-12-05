let resend = null;
try {
  const { Resend } = require("resend");
  if (process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
} catch (_) {
  resend = null;
}

async function sendMail(to, subject, text, html) {
  const from = process.env.MAIL_FROM;

  console.log("[MAIL attempt]", {
    to,
    subject,
    hasResend: !!resend,
    from,
  });

  if (!resend || !from) {
    console.log("[MAIL disabled]", { reason: "missing Resend or MAIL_FROM", to, subject });
    return;
  }

  try {
    await resend.emails.send({ from, to, subject, text, html });
    console.log("[MAIL via Resend]", { to, subject });
  } catch (err) {
    console.error("Resend email error:", err);
  }
}

module.exports = { sendMail };
