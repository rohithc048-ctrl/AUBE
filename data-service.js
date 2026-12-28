/**
 * AUBE — Data & Persistence Service
 * ------------------------------------------------------------------
 * Clean abstraction layer so static sample data can be swapped for
 * Google Sheets, an n8n webhook, or a REST backend without rewriting UI.
 *
 * Exposed functions (via window.AubeData & global aliases):
 *   - loadEnquiries()
 *   - updateStatus(id, newStatus, note)
 *   - completeCallback(id)
 *   - updateCallbackTime(id, isoDateTime)
 *   - updateEnquiryDetails(id, patch)
 *   - resetDemoData()
 *   - submitDemoBooking(payload)
 */

(function () {
  const STORAGE_KEYS = {
    enquiries: "aube_demo_enquiries_v1",
    settings: "aube_demo_settings_v1",
    bookings: "aube_demo_bookings_v1",
  };

  const DEFAULT_STATUSES = ["New", "Called", "Visit", "Joined"];

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Load enquiries.
   * Currently reads from localStorage seeded by AUBE_CONFIG.sampleData.
   * When integrations.mode is "sheets" or "webhook", fetch from your live endpoint.
   */
  async function loadEnquiries() {
    const cfg = window.AUBE_CONFIG || {};
    const mode = cfg.integrations?.mode || "sample";

    if (mode === "sheets" && cfg.integrations.googleSheetsApiUrl) {
      try {
        const res = await fetch(cfg.integrations.googleSheetsApiUrl);
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length) return rows;
        }
      } catch (err) {
        console.warn("[AUBE] Falling back to sample data:", err);
      }
    }

    if (mode === "webhook" && cfg.integrations.n8nEnquiriesWebhookUrl) {
      try {
        const res = await fetch(cfg.integrations.n8nEnquiriesWebhookUrl);
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length) return rows;
        }
      } catch (err) {
        console.warn("[AUBE] Falling back to sample data:", err);
      }
    }

    const stored = safeReadJSON(STORAGE_KEYS.enquiries, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }

    const seeded = deepClone(cfg.sampleData || []);
    safeWriteJSON(STORAGE_KEYS.enquiries, seeded);
    return seeded;
  }

  function loadEnquiriesSync() {
    const cfg = window.AUBE_CONFIG || {};
    const stored = safeReadJSON(STORAGE_KEYS.enquiries, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    const seeded = deepClone(cfg.sampleData || []);
    safeWriteJSON(STORAGE_KEYS.enquiries, seeded);
    return seeded;
  }

  function saveEnquiries(list) {
    return safeWriteJSON(STORAGE_KEYS.enquiries, list);
  }

  function defaultResultForStatus(status) {
    switch (status) {
      case "New":
        return "Awaiting callback";
      case "Called":
        return "Follow-up in progress";
      case "Visit":
        return "Campus visit scheduled";
      case "Joined":
        return "Enrolled • Confirmed";
      default:
        return "Updated";
    }
  }

  /**
   * Update the pipeline status of an enquiry (New → Called → Visit → Joined).
   * Hook: POST to integrations.n8nStatusUpdateWebhookUrl when live.
   */
  function updateStatus(id, newStatus, customNote) {
    if (!DEFAULT_STATUSES.includes(newStatus)) return null;
    const list = loadEnquiriesSync();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;

    const current = list[idx];
    const prevStatus = current.status;
    current.status = newStatus;
    if (
      !current.result ||
      current.result === defaultResultForStatus(prevStatus) ||
      current.result === "Awaiting callback" ||
      current.result === "Overdue follow-up" ||
      current.result === "Callback completed"
    ) {
      current.result = defaultResultForStatus(newStatus);
    } else if (newStatus === "Joined") {
      current.result = "Enrolled • Confirmed";
      current.callbackDone = true;
    } else if (newStatus === "Visit" && current.result === "Awaiting callback") {
      current.result = "Campus visit scheduled";
    }
    if (newStatus === "Joined") {
      current.callbackDone = true;
    }
    if (typeof customNote === "string" && customNote.trim()) {
      current.notes = customNote.trim();
    }

    saveEnquiries(list);

    // Optional live webhook push
    const url = window.AUBE_CONFIG?.integrations?.n8nStatusUpdateWebhookUrl;
    if (url && window.AUBE_CONFIG?.integrations?.mode === "webhook") {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateStatus", id, status: newStatus, note: current.notes }),
      }).catch(() => {});
    }

    return list;
  }

  /**
   * Mark an enquiry's callback as completed.
   */
  function completeCallback(id) {
    const list = loadEnquiriesSync();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;

    const item = list[idx];
    item.callbackDone = true;
    if (item.status === "New") {
      item.status = "Called";
    }
    if (item.result === "Awaiting callback" || item.result === "Overdue follow-up") {
      item.result = "Callback completed";
    }

    saveEnquiries(list);
    return list;
  }

  /**
   * Add or edit an enquiry's scheduled callback timestamp.
   */
  function updateCallbackTime(id, isoDateTime) {
    const list = loadEnquiriesSync();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;

    list[idx].callbackTime = isoDateTime;
    list[idx].callbackDone = false;
    saveEnquiries(list);
    return list;
  }

  /**
   * Update editable fields inside the enquiry detail drawer.
   */
  function updateEnquiryDetails(id, patch) {
    const list = loadEnquiriesSync();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;

    list[idx] = { ...list[idx], ...patch };
    saveEnquiries(list);
    return list;
  }

  /**
   * Reset local demo enquiries & settings back to config.js defaults.
   */
  function resetDemoData() {
    const cfg = window.AUBE_CONFIG || {};
    const fresh = deepClone(cfg.sampleData || []);
    safeWriteJSON(STORAGE_KEYS.enquiries, fresh);
    localStorage.removeItem(STORAGE_KEYS.settings);
    return fresh;
  }

  /**
   * Dashboard Settings (persisted locally for demo).
   */
  function getSettings() {
    const cfg = window.AUBE_CONFIG || {};
    const defaults = {
      businessName: cfg.businessName || "Sri Chaitanya Vision Academy",
      ownerName: cfg.ownerName || "Raghavendra Rao",
      whatsappSummary: true,
      callbackReminders: true,
      primaryLanguage: cfg.brand?.primaryLanguage || "Telugu-English",
    };
    const saved = safeReadJSON(STORAGE_KEYS.settings, null);
    return saved ? { ...defaults, ...saved } : defaults;
  }

  function saveSettings(next) {
    const merged = { ...getSettings(), ...next };
    safeWriteJSON(STORAGE_KEYS.settings, merged);
    return merged;
  }

  /**
   * Classify a callback timestamp relative to today:
   *   "completed" | "overdue" | "today" | "upcoming" | "none"
   */
  function getCallbackBucket(enquiry) {
    if (!enquiry || !enquiry.callbackTime) return "none";
    if (enquiry.callbackDone || enquiry.status === "Joined") return "completed";

    const target = new Date(enquiry.callbackTime);
    if (Number.isNaN(target.getTime())) return "none";

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    if (target < startOfToday) return "overdue";
    if (target < startOfTomorrow) {
      // If time earlier today by more than 15 minutes, treat as overdue
      if (target.getTime() < now.getTime() - 15 * 60 * 1000) return "overdue";
      return "today";
    }
    return "upcoming";
  }

  /**
   * Format callback timestamp cleanly for display.
   */
  function formatCallbackTime(iso) {
    if (!iso) return "Not scheduled";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayDiff = Math.round(
      (new Date(d.getFullYear(), d.getMonth(), d.getDate()) - startOfToday) / 86400000
    );

    const timeStr = d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    if (dayDiff === 0) return `Today, ${timeStr}`;
    if (dayDiff === 1) return `Tomorrow, ${timeStr}`;
    if (dayDiff === -1) return `Yesterday, ${timeStr}`;
    const dateStr = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
    return `${dateStr}, ${timeStr}`;
  }

  function toDatetimeLocalValue(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  }

  /**
   * Demo booking submission (landing page).
   * Automatically sends the formatted email in the background to
   * AUBE_CONFIG.emailDelivery.destinationEmail (aubeai3336@gmail.com).
   * Supports "web3forms" (recommended), "formsubmit", or "webhook" (n8n + Gmail).
   * Never reports success unless the endpoint actually succeeds.
   */
  async function submitDemoBooking(payload) {
    const contact = window.AUBE_CONFIG?.contact || {};
    const delivery = window.AUBE_CONFIG?.emailDelivery || {};
    const targetEmail =
      delivery.destinationEmail || contact.email || "aubeai3336@gmail.com";
    const provider = String(delivery.provider || "web3forms").toLowerCase();
    const webhookUrl = window.AUBE_CONFIG?.integrations?.n8nDemoWebhookUrl;

    const now = new Date();
    const submittedAtIST =
      now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }) + " IST";

    const entry = {
      name: String(payload.name || "").trim(),
      phone: String(payload.phone || "").trim(),
      email: String(payload.email || "").trim(),
      businessType: String(payload.businessType || "").trim(),
      submittedAt: submittedAtIST,
    };

    const subject = `New AUBE Demo Request — ${entry.name} — ${entry.businessType}`;
    const emailBody = [
      "New demo request received from the AUBE website.",
      "",
      `Name: ${entry.name}`,
      `Phone Number: ${entry.phone}`,
      `Email Address: ${entry.email}`,
      `Business Type: ${entry.businessType}`,
      `Submitted At: ${entry.submittedAt}`,
      "",
      "Please contact the customer and schedule the demo.",
    ].join("\n");

    // 1. Custom n8n / backend webhook (used if provider === "webhook" or URL configured)
    if (provider === "webhook" || webhookUrl) {
      if (!webhookUrl) {
        return {
          ok: false,
          error:
            "Webhook endpoint is not configured yet. Add n8nDemoWebhookUrl in config.js or switch emailDelivery.provider to \"web3forms\".",
        };
      }
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            to: targetEmail,
            subject,
            body: emailBody,
            ...entry,
          }),
        });
        if (!res.ok) {
          return {
            ok: false,
            error: "Could not send your demo request right now. Please try again in a moment.",
          };
        }
        return { ok: true, entry, subject, emailBody };
      } catch {
        return {
          ok: false,
          error: "Network error while sending your request. Please check your connection and try again.",
        };
      }
    }

    // 2. Web3Forms (recommended static-site email service — public access key only)
    if (provider === "web3forms") {
      const accessKey = String(delivery.web3FormsAccessKey || "").trim();
      if (!accessKey) {
        return {
          ok: false,
          needsKey: true,
          error:
            "Demo booking email is almost ready — please add your Web3Forms access key in config.js (emailDelivery.web3FormsAccessKey) to activate delivery to aubeai3336@gmail.com.",
        };
      }

      const web3Url = delivery.web3FormsEndpoint || "https://api.web3forms.com/submit";
      try {
        const res = await fetch(web3Url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: accessKey,
            subject,
            from_name: "AUBE Website",
            replyto: entry.email,
            name: entry.name,
            phone: entry.phone,
            email: entry.email,
            business_type: entry.businessType,
            submitted_at: entry.submittedAt,
            message: emailBody,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success !== true) {
          return {
            ok: false,
            error:
              data.message ||
              "We could not send your request right now. Please try again in a moment.",
          };
        }

        return { ok: true, entry, subject, emailBody };
      } catch {
        return {
          ok: false,
          error: "Unable to send your request right now. Please check your internet connection and try again.",
        };
      }
    }

    // 3. FormSubmit fallback (zero key, requires one-time inbox activation)
    const formSubmitUrl =
      delivery.formSubmitEndpoint || `https://formsubmit.co/ajax/${targetEmail}`;
    try {
      const res = await fetch(formSubmitUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: subject,
          _template: "box",
          _replyto: entry.email,
          _captcha: "false",
          message: emailBody,
        }),
      });

      const data = await res.json().catch(() => ({}));
      const msg = String(data.message || "");
      const isSuccess =
        res.ok && (data.success === true || data.success === "true");

      if (!isSuccess) {
        const needsActivation = /activate|confirm|verification/i.test(msg);
        return {
          ok: false,
          needsActivation,
          error: needsActivation
            ? "Email delivery is waiting for one-time activation. Please confirm the activation email in aubeai3336@gmail.com, then submit again."
            : "The email service could not send your request right now. Please try again shortly.",
        };
      }

      return { ok: true, entry, subject, emailBody };
    } catch {
      return {
        ok: false,
        error: "Unable to send your request right now. Please check your internet connection and try again.",
      };
    }
  }

  const api = {
    loadEnquiries,
    loadEnquiriesSync,
    saveEnquiries,
    updateStatus,
    completeCallback,
    updateCallbackTime,
    updateEnquiryDetails,
    resetDemoData,
    getSettings,
    saveSettings,
    getCallbackBucket,
    formatCallbackTime,
    toDatetimeLocalValue,
    submitDemoBooking,
    STATUSES: DEFAULT_STATUSES,
  };

  window.AubeData = api;

  /* Requested top-level clean helper aliases */
  window.loadEnquiries = loadEnquiries;
  window.updateStatus = updateStatus;
  window.completeCallback = completeCallback;
  window.submitDemoBooking = submitDemoBooking;
})();
