const nodemailer = require("nodemailer");

/**
 * Send the daily summary email via SMTP.
 */
async function sendSummaryEmail(config, summary) {
  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPassword,
    },
  });

  const todayStr = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const info = await transporter.sendMail({
    from: config.smtpUser,
    to: config.summaryTo,
    subject: `MK Transfers Daily Summary - ${todayStr} (${summary.bookingCount} booking${summary.bookingCount !== 1 ? "s" : ""})`,
    text: summary.text,
    html: summary.html,
  });

  return info;
}

module.exports = { sendSummaryEmail };
