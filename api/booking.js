/**
 * AUBE — Vercel Serverless Function: POST /api/booking
 * Validates booking details, computes server-side pricing, and forwards
 * the payload to process.env.N8N_BOOKING_WEBHOOK.
 *
 * Required Vercel Environment Variable:
 *   N8N_BOOKING_WEBHOOK  (never returned to the browser)
 */

const VALID_PLANS = ["pilot", "starter", "standard", "custom"];

const PLAN_PRICES_EX_GST = {
  pilot: 2999,
  starter: 2999,
  standard: 4999,
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function normalizeTenDigitPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  return /^\d{10}$/.test(digits) ? digits : "";
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
  }
  body = body || {};

  const plan = String(body.plan || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  const organisation = String(body.organisation || "").trim();
  const orgType = String(body.orgType || "").trim();
  const city = String(body.city || "").trim();
  const email = String(body.email || "").trim();
  const phone = normalizeTenDigitPhone(body.phone);
  const gst = String(body.gst || "").trim();
  const message = String(body.message || "").trim();
  const whatsappConsent = Boolean(body.whatsappConsent);

  if (!VALID_PLANS.includes(plan)) {
    return res.status(400).json({
      error: "Please select a valid plan: Pilot, Starter, Standard or Custom.",
    });
  }
  if (!name) {
    return res.status(400).json({ error: "Please enter your full name." });
  }
  if (!organisation) {
    return res.status(400).json({ error: "Please enter your organisation name." });
  }
  if (!orgType) {
    return res.status(400).json({ error: "Please select your organisation type." });
  }
  if (!city) {
    return res.status(400).json({ error: "Please enter your city." });
  }
  if (!phone) {
    return res.status(400).json({ error: "Please enter a valid 10-digit phone number." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const webhookUrl =
    process.env.N8N_BOOKING_WEBHOOK ||
    "https://aiaube.app.n8n.cloud/webhook/6922fb2d-66b5-4c9a-9ba0-f67e08fdd1c6";
  if (!webhookUrl) {
    return res.status(500).json({ error: "Booking service not configured" });
  }

  let planPrice = null;
  let gstAmount = null;
  let totalAmount = null;

  if (Object.prototype.hasOwnProperty.call(PLAN_PRICES_EX_GST, plan)) {
    planPrice = PLAN_PRICES_EX_GST[plan];
    gstAmount = Math.round(planPrice * 0.18);
    totalAmount = Math.round(planPrice * 1.18);
  }

  const payload = {
    plan,
    planPrice,
    gstAmount,
    totalAmount,
    name,
    organisation,
    orgType,
    city,
    phone,
    email,
    gst,
    message,
    whatsappConsent,
    submittedAt: new Date().toISOString(),
  };

  try {
    const n8nRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!n8nRes.ok) {
      return res.status(502).json({ error: "Could not save booking." });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Could not save booking." });
  }
};
