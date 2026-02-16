require("dotenv").config();

const { fetchTodaysEmails } = require("./src/emailReader");
const { buildSummary } = require("./src/summaryBuilder");
const { sendSummaryEmail } = require("./src/sendSummary");

// ── Load config from environment ──
const config = {
  imapHost: process.env.IMAP_HOST,
  imapPort: Number(process.env.IMAP_PORT) || 993,
  imapUser: process.env.IMAP_USER,
  imapPassword: process.env.IMAP_PASSWORD,
  smtpHost: process.env.SMTP_HOST,
  smtpPort: Number(process.env.SMTP_PORT) || 465,
  smtpUser: process.env.SMTP_USER,
  smtpPassword: process.env.SMTP_PASSWORD,
  summaryTo: process.env.SUMMARY_TO,
  filterFrom: process.env.FILTER_FROM || "",
};

// ── Validate required config ──
const required = ["imapHost", "imapUser", "imapPassword", "smtpHost", "smtpUser", "smtpPassword", "summaryTo"];
const missing = required.filter((k) => !config[k]);
if (missing.length > 0) {
  console.error(`Missing required config: ${missing.join(", ")}`);
  console.error("Copy .env.example to .env and fill in your credentials.");
  process.exit(1);
}

async function main() {
  const mode = process.argv[2]; // --send, --print, or default (send)

  console.log("Connecting to mailbox...");
  const emails = await fetchTodaysEmails(config);
  console.log(`Found ${emails.length} email(s) from today.`);

  const summary = buildSummary(emails);

  if (mode === "--print") {
    // Print to console only (useful for testing / cron log)
    console.log("\n" + summary.text);
    return;
  }

  // Default: send the summary email
  console.log("Sending daily summary email...");
  const info = await sendSummaryEmail(config, summary);
  console.log(`Summary sent to ${config.summaryTo} (messageId: ${info.messageId})`);
}

main().catch((err) => {
  console.error("Daily summary failed:", err.message);
  process.exit(1);
});
