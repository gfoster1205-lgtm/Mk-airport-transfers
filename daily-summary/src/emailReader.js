const Imap = require("imap");
const { simpleParser } = require("mailparser");

/**
 * Connect to the configured IMAP mailbox and fetch today's booking emails.
 * Returns an array of parsed mail objects.
 */
function fetchTodaysEmails(config) {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: config.imapUser,
      password: config.imapPassword,
      host: config.imapHost,
      port: config.imapPort,
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
    });

    const emails = [];

    imap.once("ready", () => {
      imap.openBox("INBOX", true, (err) => {
        if (err) return reject(err);

        // Build search: emails from today, optionally filtered by sender
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const criteria = [["SINCE", today]];

        if (config.filterFrom) {
          criteria.push(["FROM", config.filterFrom]);
        }

        imap.search(criteria, (err, results) => {
          if (err) return reject(err);
          if (!results || results.length === 0) {
            imap.end();
            return resolve([]);
          }

          const fetcher = imap.fetch(results, { bodies: "" });

          fetcher.on("message", (msg) => {
            msg.on("body", (stream) => {
              simpleParser(stream, (err, parsed) => {
                if (err) return; // skip unparseable messages
                emails.push(parsed);
              });
            });
          });

          fetcher.once("end", () => {
            // Give simpleParser a moment to finish async parsing
            setTimeout(() => {
              imap.end();
              resolve(emails);
            }, 1000);
          });

          fetcher.once("error", reject);
        });
      });
    });

    imap.once("error", reject);
    imap.connect();
  });
}

module.exports = { fetchTodaysEmails };
