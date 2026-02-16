/**
 * Parse a Formspree booking email body into structured booking data.
 * Formspree sends plain-text emails with "field: value" lines.
 */
function parseBookingEmail(parsed) {
  const text = parsed.text || "";
  const get = (label) => {
    const re = new RegExp(`${label}\\s*[:=]\\s*(.+)`, "i");
    const m = text.match(re);
    return m ? m[1].trim() : "";
  };

  return {
    name: get("name") || get("full name"),
    phone: get("phone") || get("phone number"),
    email: get("email") || get("email address"),
    pickup: get("pickup") || get("pickup address"),
    dropoff: get("dropoff") || get("drop-off") || get("airport"),
    datetime: get("datetime") || get("date") || get("date/time"),
    notes: get("notes") || get("additional notes"),
    receivedAt: parsed.date,
    subject: parsed.subject || "",
  };
}

/**
 * Determine airport-specific prep notes (drive time estimates from MK,
 * terminal tips, common flight info).
 */
function airportPrepNotes(dropoff) {
  const d = (dropoff || "").toLowerCase();

  if (d.includes("heathrow")) {
    return {
      airport: "Heathrow (LHR)",
      estimatedDrive: "~1 hr 15 min from Milton Keynes (M1 > M25 > M4)",
      tips: [
        "Check which terminal the passenger needs (T2-T5)",
        "T5 drop-off charge applies - use the free drop-off zone if needed",
        "Peak M25 traffic between 07:00-09:30 and 16:00-18:30",
      ],
    };
  }
  if (d.includes("gatwick")) {
    return {
      airport: "Gatwick (LGW)",
      estimatedDrive: "~1 hr 45 min from Milton Keynes (M1 > M25 > M23)",
      tips: [
        "Confirm North or South terminal",
        "Free drop-off available on lower forecourt",
        "Allow extra time for M25 congestion",
      ],
    };
  }
  if (d.includes("luton")) {
    return {
      airport: "Luton (LTN)",
      estimatedDrive: "~40 min from Milton Keynes (M1 south)",
      tips: [
        "Free drop-off at the terminal forecourt (10 min limit)",
        "Straightforward M1 route - watch for roadworks",
        "Closest airport, good option for early/late flights",
      ],
    };
  }
  if (d.includes("stansted")) {
    return {
      airport: "Stansted (STN)",
      estimatedDrive: "~1 hr 30 min from Milton Keynes (A421 > M11)",
      tips: [
        "Single terminal - drop-off is straightforward",
        "Free drop-off for up to 15 minutes at the terminal",
        "A421/A1 route can be slow during peak hours",
      ],
    };
  }
  if (d.includes("birmingham")) {
    return {
      airport: "Birmingham (BHX)",
      estimatedDrive: "~1 hr 15 min from Milton Keynes (M1 > M6 > A45)",
      tips: [
        "Single terminal with clearly marked drop-off zone",
        "Free drop-off for 10 minutes",
        "M6 can be congested near Coventry junction",
      ],
    };
  }

  return {
    airport: dropoff || "Unknown",
    estimatedDrive: "Check route planner",
    tips: ["Confirm exact destination with the customer"],
  };
}

/**
 * Build an HTML + plain-text daily summary from an array of parsed emails.
 */
function buildSummary(parsedEmails) {
  const bookings = parsedEmails.map(parseBookingEmail);

  // Sort by transfer datetime (earliest first)
  bookings.sort((a, b) => {
    const da = new Date(a.datetime || 0);
    const db = new Date(b.datetime || 0);
    return da - db;
  });

  const todayStr = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // ── Plain text version ──
  let text = `MK AIRPORT TRANSFERS - DAILY SUMMARY\n`;
  text += `${todayStr}\n`;
  text += `${"=".repeat(50)}\n\n`;

  if (bookings.length === 0) {
    text += "No new booking emails found today.\n";
    text += "\nTODOS:\n- [ ] Check Formspree dashboard for any missed submissions\n";
    text += "- [ ] Review voicemail / WhatsApp for manual bookings\n";
  } else {
    text += `${bookings.length} NEW BOOKING(S) RECEIVED\n\n`;

    bookings.forEach((b, i) => {
      const prep = airportPrepNotes(b.dropoff);
      text += `----- Booking #${i + 1} -----\n`;
      text += `Customer:      ${b.name}\n`;
      text += `Phone:         ${b.phone}\n`;
      text += `Email:         ${b.email || "not provided"}\n`;
      text += `Pickup:        ${b.pickup}\n`;
      text += `Destination:   ${prep.airport}\n`;
      text += `Date/Time:     ${b.datetime}\n`;
      text += `Notes:         ${b.notes || "none"}\n`;
      text += `Est. Drive:    ${prep.estimatedDrive}\n`;
      text += `\nPrep Notes:\n`;
      prep.tips.forEach((t) => (text += `  • ${t}\n`));
      text += `\n`;
    });

    text += `${"=".repeat(50)}\n`;
    text += `TODAY'S ACTION ITEMS / TODOS\n`;
    text += `${"=".repeat(50)}\n\n`;

    bookings.forEach((b, i) => {
      text += `Booking #${i + 1} (${b.name} → ${airportPrepNotes(b.dropoff).airport}):\n`;
      text += `  - [ ] Confirm booking with ${b.name} via ${b.phone}\n`;
      if (b.email) {
        text += `  - [ ] Send email confirmation to ${b.email}\n`;
      }
      text += `  - [ ] Verify pickup address: ${b.pickup}\n`;
      text += `  - [ ] Check route & traffic for ${b.datetime}\n`;
      if (b.notes) {
        text += `  - [ ] Review customer notes: "${b.notes}"\n`;
      }
      text += `  - [ ] Ensure vehicle is clean and fuelled\n`;
      text += `\n`;
    });

    text += `GENERAL DAILY TODOS:\n`;
    text += `  - [ ] Check Formspree dashboard for any missed submissions\n`;
    text += `  - [ ] Review voicemail / WhatsApp for manual bookings\n`;
    text += `  - [ ] Confirm all drivers are available and assigned\n`;
    text += `  - [ ] Check traffic / weather alerts for today's routes\n`;
  }

  // ── HTML version ──
  let html = `
<!DOCTYPE html>
<html>
<head><style>
  body { font-family: Arial, sans-serif; color: #333; max-width: 700px; margin: 0 auto; }
  h1 { color: #004080; border-bottom: 2px solid #004080; padding-bottom: 8px; }
  h2 { color: #004080; margin-top: 28px; }
  .booking { background: #f4f8ff; border-left: 4px solid #004080; padding: 14px 18px; margin: 16px 0; border-radius: 4px; }
  .booking h3 { margin: 0 0 8px 0; color: #003060; }
  .field { margin: 3px 0; }
  .label { font-weight: bold; display: inline-block; min-width: 120px; }
  .tips { background: #fffbe6; padding: 10px 14px; border-radius: 4px; margin-top: 8px; }
  .tips li { margin: 4px 0; }
  .todos { background: #f0fff0; padding: 14px 18px; border-radius: 4px; margin: 10px 0; }
  .todos li { margin: 5px 0; }
  .general { background: #fff5f0; padding: 14px 18px; border-radius: 4px; margin-top: 20px; }
  .count { font-size: 1.2em; font-weight: bold; color: #004080; }
</style></head>
<body>
<h1>MK Airport Transfers &mdash; Daily Summary</h1>
<p>${todayStr}</p>`;

  if (bookings.length === 0) {
    html += `<p>No new booking emails found today.</p>
    <div class="general">
      <h2>Todos</h2>
      <ul>
        <li>Check Formspree dashboard for any missed submissions</li>
        <li>Review voicemail / WhatsApp for manual bookings</li>
      </ul>
    </div>`;
  } else {
    html += `<p class="count">${bookings.length} new booking(s) received</p>`;

    bookings.forEach((b, i) => {
      const prep = airportPrepNotes(b.dropoff);
      html += `
      <div class="booking">
        <h3>Booking #${i + 1}: ${b.name} &rarr; ${prep.airport}</h3>
        <div class="field"><span class="label">Customer:</span> ${b.name}</div>
        <div class="field"><span class="label">Phone:</span> ${b.phone}</div>
        <div class="field"><span class="label">Email:</span> ${b.email || "not provided"}</div>
        <div class="field"><span class="label">Pickup:</span> ${b.pickup}</div>
        <div class="field"><span class="label">Destination:</span> ${prep.airport}</div>
        <div class="field"><span class="label">Date/Time:</span> ${b.datetime}</div>
        <div class="field"><span class="label">Notes:</span> ${b.notes || "none"}</div>
        <div class="field"><span class="label">Est. Drive:</span> ${prep.estimatedDrive}</div>
        <div class="tips">
          <strong>Prep Notes:</strong>
          <ul>${prep.tips.map((t) => `<li>${t}</li>`).join("")}</ul>
        </div>
      </div>`;
    });

    html += `<h2>Today's Action Items / Todos</h2>`;
    bookings.forEach((b, i) => {
      const prep = airportPrepNotes(b.dropoff);
      html += `
      <div class="todos">
        <strong>Booking #${i + 1} (${b.name} &rarr; ${prep.airport}):</strong>
        <ul>
          <li>Confirm booking with ${b.name} via ${b.phone}</li>
          ${b.email ? `<li>Send email confirmation to ${b.email}</li>` : ""}
          <li>Verify pickup address: ${b.pickup}</li>
          <li>Check route &amp; traffic for ${b.datetime}</li>
          ${b.notes ? `<li>Review customer notes: &quot;${b.notes}&quot;</li>` : ""}
          <li>Ensure vehicle is clean and fuelled</li>
        </ul>
      </div>`;
    });

    html += `
    <div class="general">
      <h2>General Daily Todos</h2>
      <ul>
        <li>Check Formspree dashboard for any missed submissions</li>
        <li>Review voicemail / WhatsApp for manual bookings</li>
        <li>Confirm all drivers are available and assigned</li>
        <li>Check traffic / weather alerts for today's routes</li>
      </ul>
    </div>`;
  }

  html += `</body></html>`;

  return { text, html, bookingCount: bookings.length, bookings };
}

module.exports = { buildSummary, parseBookingEmail, airportPrepNotes };
