/**
 * Health Tracker Dashboard — Backend
 * -----------------------------------
 * Handles two things the browser app can't do on its own:
 *   1. POST /api/health-sync   — receives steps/active calories from an Apple
 *      Shortcuts automation and stores them for today.
 *   2. A daily cron job that emails you a reminder to log your weight/habits,
 *      using SendGrid.
 *
 * This is a minimal, single-user starter. Swap the file-based store below for
 * a real database (Postgres/Supabase, etc.) whenever you're ready to scale
 * past "just me."
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const fs = require("fs");
const path = require("path");
const sgMail = require("@sendgrid/mail");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, "health-sync-data.json");
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL;       // must be a SendGrid-verified sender
const TO_EMAIL = process.env.TO_EMAIL;           // your own email address
const REMINDER_CRON = process.env.REMINDER_CRON || "0 20 * * *"; // default: 8 PM daily

if (SENDGRID_API_KEY) sgMail.setApiKey(SENDGRID_API_KEY);

/* --------------------------- simple file store --------------------------- */
function loadStore() {
  if (!fs.existsSync(DATA_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (e) {
    console.error("Failed to read data file, starting fresh:", e.message);
    return {};
  }
}
function saveStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/* -------------------------------------------------------------------------
   POST /api/health-sync
   Expected JSON body from the Shortcuts automation:
   {
     "date": "2026-07-16",
     "steps": 8432,
     "activeCalories": 412
   }
   ------------------------------------------------------------------------- */
app.post("/api/health-sync", (req, res) => {
  const { date, steps, activeCalories } = req.body || {};
  if (!date) {
    return res.status(400).json({ error: "Missing 'date' field (YYYY-MM-DD)." });
  }

  const store = loadStore();
  store[date] = {
    ...(store[date] || {}),
    steps: steps ?? store[date]?.steps ?? null,
    activeCalories: activeCalories ?? store[date]?.activeCalories ?? null,
    source: "apple_health",
    syncedAt: new Date().toISOString()
  };
  saveStore(store);

  console.log(`[health-sync] ${date}: ${steps ?? "?"} steps, ${activeCalories ?? "?"} kcal active`);
  res.json({ ok: true, saved: store[date] });
});

/* Simple GET so the frontend (or you) can check what's synced for a date */
app.get("/api/health-sync/:date", (req, res) => {
  const store = loadStore();
  res.json(store[req.params.date] || null);
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Health Tracker backend listening on port ${PORT}`);
  console.log(`Webhook endpoint: POST http://localhost:${PORT}/api/health-sync`);
});

/* ------------------------------ email reminder ---------------------------- */
async function sendReminderEmail() {
  if (!SENDGRID_API_KEY || !FROM_EMAIL || !TO_EMAIL) {
    console.log("[reminder] Skipped — SENDGRID_API_KEY / FROM_EMAIL / TO_EMAIL not configured yet.");
    return;
  }
  const msg = {
    to: TO_EMAIL,
    from: FROM_EMAIL,
    subject: "Reversal Tracker — log today before you close out the day",
    text: "Quick nudge: log today's weight, meals, glucose readings, and habits in your Health Tracker Dashboard if you haven't yet.",
    html: `
      <div style="font-family:sans-serif; max-width:480px;">
        <h2 style="color:#1F4B44;">Don't forget today's log</h2>
        <p>A quick reminder to log today's weight, meals, glucose readings, and daily habits in your dashboard before the day closes out.</p>
        <p style="color:#6B7B74; font-size:13px;">Consistency matters more than perfection — even a partial log helps the trend.</p>
      </div>
    `
  };
  try {
    await sgMail.send(msg);
    console.log("[reminder] Email sent.");
  } catch (e) {
    console.error("[reminder] Failed to send:", e.message);
  }
}

// Runs daily at the time set in REMINDER_CRON (default 8 PM server time)
cron.schedule(REMINDER_CRON, sendReminderEmail);
