# MK Airport Transfers — Daily Email Summary

Reads your inbox each morning, finds new booking emails from Formspree, and
sends you a detailed summary with preparation notes and a todo checklist.

## What the summary includes

For **each booking**:
- Customer details (name, phone, email)
- Pickup and destination info
- Airport-specific prep notes (estimated drive time, terminal tips, traffic warnings)
- Action items: confirm with customer, verify address, check traffic, prep vehicle

**General daily todos**:
- Check Formspree dashboard for missed submissions
- Review voicemail / WhatsApp for manual bookings
- Confirm driver availability
- Check traffic and weather alerts

## Setup

1. **Install dependencies**

   ```
   cd daily-summary
   npm install
   ```

2. **Configure credentials**

   ```
   cp .env.example .env
   ```

   Edit `.env` with your email credentials. For Gmail, use an
   [App Password](https://support.google.com/accounts/answer/185833) (not your
   regular password).

3. **Test it** (prints summary to terminal, does not send email)

   ```
   npm run summary -- --print
   ```

4. **Run it** (sends the summary email)

   ```
   npm run summary
   ```

## Schedule it to run daily

Use a cron job to run the summary every morning. For example, at 6:00 AM:

```
crontab -e
```

Add this line (adjust the path to your installation):

```
0 6 * * * cd /path/to/daily-summary && /usr/bin/node index.js >> /var/log/mk-summary.log 2>&1
```
