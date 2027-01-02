/**
 * AUBE — Vercel Serverless Function: POST /api/create-order
 * Creates a Razorpay order with SERVER-SIDE pricing (never trusts browser amount).
 *
 * Required Vercel Environment Variables:
 *   RAZORPAY_KEY_ID      (public key returned to Checkout)
 *   RAZORPAY_KEY_SECRET  (private secret — server only, never exposed)
 */

const PLAN_PRICES_EX_GST = {
  pilot: 2999,
  starter: 2999,
  standard: 4999,
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function normalizePhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^\d{10}$/.test(digits) ? digits : "";
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({
      error: "Payment is not configured yet. Please contact us to complete your booking.",
    });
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

  const planKey = String(body.plan || "").trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(PLAN_PRICES_EX_GST, planKey)) {
    return res.status(400).json({
      error: "Please select a valid plan: Pilot, Starter or Standard.",
    });
  }

  const name = String(body.name || "").trim();
  const organisation = String(body.organisation || "").trim();
  const orgType = String(body.orgType || "").trim();
  const city = String(body.city || "").trim();
  const phone = normalizePhone(body.phone);
  const email = String(body.email || "").trim();
  const gst = String(body.gst || "").trim();
  const message = String(body.message || "").trim();

  if (name.length < 2) {
    return res.status(400).json({ error: "Please enter your full name." });
  }
  if (organisation.length < 2) {
    return res.status(400).json({ error: "Please enter your organisation name." });
  }
  if (!orgType) {
    return res.status(400).json({ error: "Please select your organisation type." });
  }
  if (city.length < 2) {
    return res.status(400).json({ error: "Please enter your city." });
  }
  if (!phone) {
    return res.status(400).json({ error: "Please enter a valid 10-digit phone number." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  // Server-side amount calculation: price * 1.18, converted to paise and rounded
  const basePrice = PLAN_PRICES_EX_GST[planKey];
  const amount = Math.round(basePrice * 1.18 * 100);
  const receipt = `aube_${Date.now()}`;

  const authHeader =
    "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const orderPayload = {
    amount,
    currency: "INR",
    receipt,
    notes: {
      plan: planKey,
      name: name.slice(0, 120),
      organisation: organisation.slice(0, 120),
      orgType: orgType.slice(0, 60),
      phone,
      email: email.slice(0, 120),
      city: city.slice(0, 80),
      gst: gst.slice(0, 30),
      message: message.slice(0, 200),
    },
  };

  try {
    const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderPayload),
    });

    const rzData = await rzRes.json().catch(() => ({}));
    if (!rzRes.ok || !rzData.id) {
      return res.status(502).json({
        error: "Could not start payment right now. Please try again shortly.",
      });
    }

    return res.status(200).json({
      orderId: rzData.id,
      amount: rzData.amount,
      currency: rzData.currency,
      keyId,
    });
  } catch {
    return res.status(502).json({
      error: "Could not connect to the payment gateway. Please try again shortly.",
    });
  }
};
