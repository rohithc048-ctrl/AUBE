/**
 * AUBE — Landing Page Interactions
 * Uses CONFIG from config.js. No keys or secrets in frontend code.
 * Start Booking posts directly to CONFIG.BOOKING_WEBHOOK_URL.
 */

(function () {
  "use strict";

  const siteConfig = window.CONFIG || {
    PUBLIC_PHONE: "8125222620",
    PUBLIC_EMAIL: "aubeai3336@gmail.com",
    BOOKING_WEBHOOK_URL: "",
    TEAM: [
      "CH. Rohith",
      "G. Koushik Varma",
      "A. Siddik",
      "CH. Jai Kalyan",
      "A. Chandu",
      "A. Teja Varma",
    ],
    SAMPLE_AUDIO: "",
  };
  const cfg = window.AUBE_CONFIG || {};

  /* ── Helpers ────────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function normalizeDigits(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return digits;
    return digits;
  }

  function formatPublicPhoneDisplay(phone) {
    const full = normalizeDigits(phone);
    if (full.length === 12 && full.startsWith("91")) {
      const local = full.slice(2);
      return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
    }
    return String(phone || "");
  }

  function normalizeTelHref(phone) {
    const full = normalizeDigits(phone);
    return full ? `tel:+${full}` : "#start-booking";
  }

  function normalizeWaHref(phone) {
    const full = normalizeDigits(phone);
    return full ? `https://wa.me/${full}` : "#start-booking";
  }

  function normalizeMailHref(email) {
    const clean = String(email || "").trim();
    return clean ? `mailto:${clean}` : "#start-booking";
  }

  function formatINR(num) {
    return `₹${Math.round(num).toLocaleString("en-IN")}`;
  }

  /* ── Hydrate Public Phone & Email from CONFIG ───────────────────── */
  document.querySelectorAll("[data-config-phone]").forEach((el) => {
    el.textContent = formatPublicPhoneDisplay(siteConfig.PUBLIC_PHONE);
  });
  document.querySelectorAll("[data-config-phone-link]").forEach((el) => {
    el.setAttribute("href", normalizeTelHref(siteConfig.PUBLIC_PHONE));
  });
  document.querySelectorAll("[data-config-wa-link]").forEach((el) => {
    el.setAttribute("href", normalizeWaHref(siteConfig.PUBLIC_PHONE));
  });
  document.querySelectorAll("[data-config-email]").forEach((el) => {
    el.textContent = siteConfig.PUBLIC_EMAIL;
  });
  document.querySelectorAll("[data-config-email-link]").forEach((el) => {
    el.setAttribute("href", normalizeMailHref(siteConfig.PUBLIC_EMAIL));
  });

  /* ── Populate Team Cards (short names + initials from CONFIG.TEAM) ─ */
  const SHORT_NAMES = {
    "CH. Rohith": "Rohith",
    "G. Koushik Varma": "Koushik",
    "A. Siddik": "Siddik",
    "CH. Jai Kalyan": "Jai Kalyan",
    "A. Chandu": "Chandu",
    "A. Teja Varma": "Teja",
  };

  function getInitials(fullName) {
    const words = String(fullName || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const first = words[0] ? words[0][0] : "";
    const second = words[1] ? words[1][0] : "";
    return `${first}${second}`.toUpperCase();
  }

  const teamGrid = document.getElementById("teamGrid");
  if (teamGrid && Array.isArray(siteConfig.TEAM)) {
    teamGrid.innerHTML = siteConfig.TEAM.map((fullName) => {
      const shortName = SHORT_NAMES[fullName] || fullName;
      const initials = getInitials(fullName);
      return `
      <article class="team-card">
        <div class="team-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
        <div class="team-info">
          <h3 class="team-name">${escapeHtml(shortName)}</h3>
          <p class="team-inst">VISHNU INSTITUTE OF TECHNOLOGY</p>
          <p class="team-branch">ECE · 3rd year</p>
        </div>
      </article>`;
    }).join("");
  }

  /* ── Announcement Bar Dismiss ───────────────────────────────────── */
  const announceBar = document.getElementById("announceBar");
  document.getElementById("announceClose")?.addEventListener("click", () => {
    if (announceBar) announceBar.hidden = true;
  });

  /* ── Sticky Nav Scroll State & Mobile Drawer ────────────────────── */
  const siteNav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function updateNavScroll() {
    if (!siteNav) return;
    siteNav.classList.toggle("is-scrolled", window.scrollY > 18);
  }
  window.addEventListener("scroll", updateNavScroll, { passive: true });
  updateNavScroll();

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ── Hero Greeting Cycle: Telugu → English (2s each) ────────────── */
  const greetingEl = document.getElementById("greetingCycle");
  if (greetingEl) {
    const GREETINGS = [
      { text: "నమస్కారం", lang: "te" },
      { text: "Hello", lang: "en" },
    ];
    let greetIdx = 0;

    setInterval(() => {
      greetingEl.classList.add("is-swapping");
      setTimeout(() => {
        greetIdx = (greetIdx + 1) % GREETINGS.length;
        greetingEl.textContent = GREETINGS[greetIdx].text;
        greetingEl.setAttribute("lang", GREETINGS[greetIdx].lang);
        greetingEl.classList.remove("is-swapping");
      }, 240);
    }, 2000);
  }

  /* ── Hero "Hear a call" scroll button (no autoplay) ─────────────── */
  document.getElementById("heroHearCallBtn")?.addEventListener("click", () => {
    document.getElementById("sample")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ── Interactive Scenario Preview (Telugu) ──────────────────────── */
  const PRESETS = {
    fees: {
      prompt:
        "Answer Intermediate MPC fee and hostel enquiries and note the caller's name, phone number and question.",
      greeting:
        "“Namaskaram. Nenu Anuradha, AI assistant. MPC fees mariyu hostel details note cheskuntanu. Mee peru, phone number cheppagalara?”",
      fields: ["Caller name", "Phone number", "Course or class", "Message"],
      nextStep: "Your office team calls back with exact fees and hostel details.",
    },
    admission: {
      prompt:
        "Take Class 10 admission enquiries and note the caller's name, phone number and question.",
      greeting:
        "“Namaskaram. Class 10 admission details gurinchi call chesara? Mee peru, phone number mariyu mee question cheppagalara?”",
      fields: ["Caller name", "Phone number", "Class", "Message"],
      nextStep: "Your office team calls back to explain admission steps.",
    },
    neet: {
      prompt:
        "Take NEET and JEE coaching batch enquiries and note the student class and caller phone number.",
      greeting:
        "“Namaskaram. NEET or JEE coaching batch kosam call chesara? Student class, mee peru mariyu phone number cheptara?”",
      fields: ["Caller name", "Phone number", "Course", "Message"],
      nextStep: "Your staff calls back with batch timings and seat details.",
    },
    demo: {
      prompt:
        "Note demo class requests with the caller's name, phone number and subject interest.",
      greeting:
        "“Namaskaram. Demo class kosam call chesara? Mee peru, phone number mariyu subject note cheskuntanu.”",
      fields: ["Caller name", "Phone number", "Subject", "Message"],
      nextStep: "Your office team calls back to confirm the session.",
    },
    transport: {
      prompt:
        "Note school or college bus route enquiries with caller name, phone number and area.",
      greeting:
        "“Namaskaram. Bus route check cheyyala? Mee area, peru mariyu phone number cheppandi.”",
      fields: ["Caller name", "Phone number", "Area or route", "Message"],
      nextStep: "Your transport desk calls back to confirm pickup details.",
    },
  };

  let activePresetKey = "fees";
  const builderInput = document.getElementById("builderInput");
  const builderOutput = document.getElementById("builderOutput");
  const presetBtns = Array.from(document.querySelectorAll(".preset-chip"));
  const previewBtn = document.getElementById("builderPreviewBtn");

  function renderBuilderPreview(customText) {
    if (!builderOutput) return;
    const base = PRESETS[activePresetKey] || PRESETS.fees;
    const text = (customText ?? builderInput?.value ?? base.prompt).trim();
    const isPresetMatch = text.toLowerCase() === base.prompt.toLowerCase();
    const shortSnippet = text.length > 78 ? `${text.slice(0, 75).trim()}...` : text;

    const greeting = isPresetMatch
      ? base.greeting
      : `“Namaskaram. Nenu Anuradha, AI assistant. ${shortSnippet} Mee peru mariyu phone number cheppagalara?”`;

    const nextStep = isPresetMatch
      ? base.nextStep
      : "Your office team reviews the note and calls the person back.";

    builderOutput.innerHTML = `
      <div class="output-card">
        <div class="output-card-label">
          <span>1. Anuradha asks</span>
          <span>Telugu</span>
        </div>
        <p>${escapeHtml(greeting)}</p>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>2. Details noted</span>
          <span>Minimal data</span>
        </div>
        <div class="output-fields">
          ${base.fields.map((f) => `<span class="output-field-tag">${escapeHtml(f)}</span>`).join("")}
        </div>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>3. Office follow-up</span>
          <span>Staff callback</span>
        </div>
        <p>${escapeHtml(nextStep)}</p>
      </div>
    `;
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activePresetKey = btn.dataset.preset || "fees";
      presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (builderInput) builderInput.value = PRESETS[activePresetKey].prompt;
      renderBuilderPreview(PRESETS[activePresetKey].prompt);
    });
  });

  previewBtn?.addEventListener("click", () => renderBuilderPreview());
  renderBuilderPreview();

  /* ── Sample Call Player (hides cleanly when SAMPLE_AUDIO is empty) ─ */
  const lpAudioState = { isPlaying: false, lastActiveIdx: 0 };

  function initLandingCallPlayer() {
    const call = cfg.sampleCall;
    const summaryEl = document.getElementById("lpCallSummary");
    const transcriptEl = document.getElementById("lpTranscriptList");
    const audioBox = document.getElementById("lpAudioBox");
    const missingEl = document.getElementById("lpAudioMissing");
    const audioEl = document.getElementById("lpSampleAudio");
    const playBtn = document.getElementById("lpPlayBtn");
    const playIcon = document.getElementById("lpPlayIcon");
    const scrubber = document.getElementById("lpScrubber");
    const curLabel = document.getElementById("lpCurTime");
    const totalLabel = document.getElementById("lpTotalTime");

    if (!call || !transcriptEl || !audioEl || !playBtn) return;

    const showMissingAudio = () => {
      if (audioBox) audioBox.hidden = true;
      if (missingEl) missingEl.hidden = false;
      const hintEl = document.getElementById("lpTranscriptHint");
      if (hintEl) hintEl.textContent = "Audio coming soon";
    };

    const audioSrc = String(siteConfig.SAMPLE_AUDIO || "").trim();
    if (!audioSrc) {
      showMissingAudio();
    } else {
      audioEl.addEventListener("error", showMissingAudio);
      audioEl.src = audioSrc;
    }

    if (summaryEl) summaryEl.textContent = call.summary;
    if (scrubber) scrubber.max = String(call.durationSeconds || 62);
    if (totalLabel) totalLabel.textContent = call.duration || "01:02";

    transcriptEl.innerHTML = call.transcript
      .map((line, idx) => {
        const start = Number(line.startTime ?? 0);
        const isAgent = String(line.speaker).toLowerCase() === "anuradha";
        const speakerColor = isAgent ? "var(--accent-seaweed)" : "var(--text-secondary)";
        const roleClass = isAgent ? "lp-transcript-line--ananya" : "lp-transcript-line--parent";
        return `
      <div class="lp-transcript-line ${roleClass}${idx === 0 ? " is-active" : ""}" data-lp-sec="${start}" role="button" tabindex="0" aria-label="Jump to ${escapeHtml(formatSeconds(start))} — ${escapeHtml(line.speaker)}">
        <div class="lp-transcript-meta">
          <span style="color:${speakerColor};font-weight:700;">${escapeHtml(line.speaker)}</span>
          <span style="color:var(--text-muted);">${escapeHtml(formatSeconds(start))}</span>
        </div>
        <p>${escapeHtml(line.text)}</p>
      </div>`;
      })
      .join("");

    const lines = Array.from(transcriptEl.querySelectorAll(".lp-transcript-line"));

    const setIcon = (playing) => {
      lpAudioState.isPlaying = playing;
      playBtn.setAttribute("aria-label", playing ? "Pause sample call" : "Play sample call");
      playIcon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
        : '<path d="M8 5v14l11-7z"/>';
    };

    const highlight = (sec, shouldScroll = true) => {
      let activeIdx = 0;
      lines.forEach((l, i) => {
        if (sec >= Number(l.dataset.lpSec || 0)) activeIdx = i;
      });
      lines.forEach((l, i) => l.classList.toggle("is-active", i === activeIdx));
      if (shouldScroll && activeIdx !== lpAudioState.lastActiveIdx) {
        const el = lines[activeIdx];
        if (el) {
          transcriptEl.scrollTo({
            top: Math.max(0, el.offsetTop - transcriptEl.clientHeight / 2 + el.clientHeight / 2),
            behavior: "smooth",
          });
        }
      }
      lpAudioState.lastActiveIdx = activeIdx;
    };

    audioEl.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        scrubber.max = String(audioEl.duration);
        totalLabel.textContent = formatSeconds(audioEl.duration);
      }
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!scrubber.matches(":active")) scrubber.value = String(audioEl.currentTime);
      curLabel.textContent = formatSeconds(audioEl.currentTime);
      highlight(audioEl.currentTime, true);
    });

    audioEl.addEventListener("play", () => setIcon(true));
    audioEl.addEventListener("pause", () => setIcon(false));
    audioEl.addEventListener("ended", () => setIcon(false));

    playBtn.addEventListener("click", () => {
      if (audioBox && audioBox.hidden) return;
      if (audioEl.paused) audioEl.play().catch(() => showMissingAudio());
      else audioEl.pause();
    });

    const seekTo = (val) => {
      const clamped = Math.max(0, Math.min(Number(scrubber.max) || 62, val));
      audioEl.currentTime = clamped;
      scrubber.value = String(clamped);
      curLabel.textContent = formatSeconds(clamped);
      highlight(clamped, true);
    };

    scrubber.addEventListener("input", () => {
      const val = Number(scrubber.value);
      curLabel.textContent = formatSeconds(val);
      highlight(val, false);
      if (Number.isFinite(audioEl.duration)) audioEl.currentTime = val;
    });

    scrubber.addEventListener("change", () => seekTo(Number(scrubber.value)));

    lines.forEach((line) => {
      const jump = () => {
        if (audioBox && audioBox.hidden) return;
        seekTo(Number(line.dataset.lpSec || 0));
        audioEl.play().catch(() => { });
      };
      line.addEventListener("click", jump);
      line.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jump();
        }
      });
    });
  }
  initLandingCallPlayer();

  /* ── Plans & Inline Plan Details Panel ──────────────────────────── */
  const PLANS = {
    pilot: {
      name: "Pilot",
      price: 2999,
      features: [
        "Anuradha answers your office line when busy or not answered",
        "250 minutes + 100 free minutes for 30 days",
        "Name, phone, requirement noted for your office team",
        "Setup help with greeting and questions",
        "Call forwarding guidance",
      ],
    },
    starter: {
      name: "Starter",
      price: 2999,
      features: [
        "200 minutes every month",
        "The same setup help",
        "Monthly usage shown in your invoice",
      ],
    },
    standard: {
      name: "Standard",
      price: 4999,
      features: [
        "400 minutes + 50 free minutes every month",
        "Priority setup support",
        "Same setup help",
      ],
    },
    custom: {
      name: "Custom",
      price: null,
      features: ["Pricing based on the minutes you need. Contact us for a quote."],
    },
  };

  function getPlanTotals(planKey) {
    const plan = PLANS[planKey];
    if (!plan || plan.price === null) return null;
    const gst = Math.round(plan.price * 0.18);
    const total = plan.price + gst;
    return { base: plan.price, gst, total };
  }

  let selectedPlanKey = "pilot";

  const panelEl = document.getElementById("planDetailsPanel");
  const panelTitle = document.getElementById("panelPlanTitle");
  const panelBreakdown = document.getElementById("panelPlanBreakdown");
  const panelFeatures = document.getElementById("panelPlanFeatures");
  const panelContinueBtn = document.getElementById("panelContinueBtn");
  const panelChangePlanBtn = document.getElementById("panelChangePlanBtn");

  const bookPlanSelect = document.getElementById("bookPlan");
  const bookingPlanSummary = document.getElementById("bookingPlanSummary");
  const bookingPlanLabel = document.getElementById("bookingPlanLabel");
  const bookingPlanDetail = document.getElementById("bookingPlanDetail");
  const bookSubmitBtn = document.getElementById("bookSubmitBtn");

  const PLAN_SUMMARY_DETAIL = {
    pilot: "₹2,999 for 30 days (excludes GST)",
    starter: "₹2,999 per month (excludes GST)",
    standard: "₹4,999 per month (excludes GST)",
    custom: "Quote based on your call volume",
  };

  function syncPlanSummary() {
    const chosen = bookPlanSelect?.value || "pilot";
    const plan = PLANS[chosen] || PLANS.pilot;
    if (bookingPlanLabel) bookingPlanLabel.textContent = plan.name;
    if (bookingPlanDetail) bookingPlanDetail.textContent = PLAN_SUMMARY_DETAIL[chosen] || "";
    if (bookSubmitBtn) bookSubmitBtn.textContent = "Start booking";
  }

  function showPlanDetails(planKey) {
    const plan = PLANS[planKey];
    if (!plan || !panelEl) return;
    selectedPlanKey = planKey;

    document.querySelectorAll("[data-plan-card]").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.planCard === planKey);
    });

    if (panelTitle) panelTitle.textContent = plan.name;

    if (panelBreakdown) {
      if (plan.price !== null) {
        const t = getPlanTotals(planKey);
        panelBreakdown.textContent = `Plan price ${formatINR(t.base)} + GST ${formatINR(t.gst)} = ${formatINR(t.total)}`;
      } else {
        panelBreakdown.textContent = "Quote based on your call volume.";
      }
    }

    if (panelFeatures) {
      panelFeatures.innerHTML = plan.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    }

    panelEl.hidden = false;
    panelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  document.querySelectorAll("[data-choose-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const planKey = btn.dataset.choosePlan || "pilot";
      if (planKey === "custom") {
        if (panelEl) panelEl.hidden = true;
        document.querySelectorAll("[data-plan-card]").forEach((card) => {
          card.classList.toggle("is-selected", card.dataset.planCard === "custom");
        });
        if (bookPlanSelect) bookPlanSelect.value = "custom";
        syncPlanSummary();
        document.getElementById("start-booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => {
          document.getElementById("bookName")?.focus({ preventScroll: true });
        }, 400);
        return;
      }
      showPlanDetails(planKey);
    });
  });

  panelChangePlanBtn?.addEventListener("click", () => {
    if (panelEl) panelEl.hidden = true;
    document.querySelectorAll("[data-plan-card]").forEach((card) => card.classList.remove("is-selected"));
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  panelContinueBtn?.addEventListener("click", () => {
    if (bookPlanSelect) bookPlanSelect.value = selectedPlanKey;
    syncPlanSummary();
    document.getElementById("start-booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      document.getElementById("bookName")?.focus({ preventScroll: true });
    }, 400);
  });

  bookPlanSelect?.addEventListener("change", syncPlanSummary);
  syncPlanSummary();

  /* ── FAQ Accordion ──────────────────────────────────────────────── */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        const t = other.querySelector(".faq-trigger");
        if (t) t.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ── Start Booking Form (direct POST to CONFIG.BOOKING_WEBHOOK_URL) ── */
  const bookingForm = document.getElementById("startBookingForm");
  const bookingErrorBanner = document.getElementById("bookingErrorBanner");
  const bookingErrorText = document.getElementById("bookingErrorText");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const bookingSuccessText = document.getElementById("bookingSuccessText");
  const bookingSuccessMeta = document.getElementById("bookingSuccessMeta");

  function setFieldError(inputEl, errEl, message) {
    if (errEl) errEl.textContent = message || "";
    if (inputEl) inputEl.classList.toggle("input--error", Boolean(message));
  }

  function showBookingError(msg) {
    if (bookingErrorText) bookingErrorText.textContent = msg;
    if (bookingErrorBanner) bookingErrorBanner.hidden = false;
  }

  function hideBookingError() {
    if (bookingErrorText) bookingErrorText.textContent = "";
    if (bookingErrorBanner) bookingErrorBanner.hidden = true;
  }

  function normalizeTenDigitPhone(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    return /^\d{10}$/.test(digits) ? digits : "";
  }

  if (bookingForm) {
    let submitting = false;

    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitting) return;
      hideBookingError();

      const planEl = document.getElementById("bookPlan");
      const nameEl = document.getElementById("bookName");
      const orgEl = document.getElementById("bookOrg");
      const orgTypeEl = document.getElementById("bookOrgType");
      const cityEl = document.getElementById("bookCity");
      const phoneEl = document.getElementById("bookPhone");
      const emailEl = document.getElementById("bookEmail");
      const gstEl = document.getElementById("bookGst");
      const msgEl = document.getElementById("bookMessage");
      const agreeEl = document.getElementById("bookAgree");
      const waConsentEl = document.getElementById("bookWhatsappConsent");

      const plan = String(planEl?.value || "pilot").toLowerCase();
      const name = nameEl.value.trim();
      const organisation = orgEl.value.trim();
      const orgType = orgTypeEl.value;
      const city = cityEl.value.trim();
      const phone = normalizeTenDigitPhone(phoneEl.value.trim());
      const email = emailEl.value.trim();
      const gst = gstEl.value.trim();
      const message = msgEl.value.trim();
      const whatsappConsent = Boolean(waConsentEl?.checked);

      let valid = true;

      if (!PLANS[plan]) {
        setFieldError(planEl, document.getElementById("errPlan"), "Please select a plan.");
        valid = false;
      } else {
        setFieldError(planEl, document.getElementById("errPlan"), "");
      }

      if (!name) {
        setFieldError(nameEl, document.getElementById("errBookName"), "Please enter your full name.");
        valid = false;
      } else {
        setFieldError(nameEl, document.getElementById("errBookName"), "");
      }

      if (!organisation) {
        setFieldError(orgEl, document.getElementById("errBookOrg"), "Please enter your organisation name.");
        valid = false;
      } else {
        setFieldError(orgEl, document.getElementById("errBookOrg"), "");
      }

      if (!orgType) {
        setFieldError(orgTypeEl, document.getElementById("errBookOrgType"), "Please select your organisation type.");
        valid = false;
      } else {
        setFieldError(orgTypeEl, document.getElementById("errBookOrgType"), "");
      }

      if (!city) {
        setFieldError(cityEl, document.getElementById("errBookCity"), "Please enter your city.");
        valid = false;
      } else {
        setFieldError(cityEl, document.getElementById("errBookCity"), "");
      }

      if (!phone) {
        setFieldError(phoneEl, document.getElementById("errBookPhone"), "Enter a valid 10-digit phone number.");
        valid = false;
      } else {
        setFieldError(phoneEl, document.getElementById("errBookPhone"), "");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, document.getElementById("errBookEmail"), "Enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, document.getElementById("errBookEmail"), "");
      }

      if (!agreeEl.checked) {
        setFieldError(agreeEl, document.getElementById("errBookAgree"), "Please agree to the terms and privacy note.");
        valid = false;
      } else {
        setFieldError(agreeEl, document.getElementById("errBookAgree"), "");
      }

      if (!valid) return;

      submitting = true;
      bookSubmitBtn.disabled = true;
      bookSubmitBtn.textContent = "Sending...";

      const PLAN_LABELS = {
        pilot: "Pilot ₹2,999",
        starter: "Starter ₹2,999",
        standard: "Standard ₹4,999",
        custom: "Custom",
      };

      const webhookUrl = String(siteConfig.BOOKING_WEBHOOK_URL || "").trim();
      if (!webhookUrl) {
        showBookingError(
          `Something went wrong. Please try again, or call ${siteConfig.PUBLIC_PHONE}.`
        );
        submitting = false;
        bookSubmitBtn.disabled = false;
        bookSubmitBtn.textContent = "Start booking";
        return;
      }

      const payload = {
        name,
        phone,
        email,
        instituteName: organisation,
        businessType: orgType,
        plan: PLAN_LABELS[plan] || "Custom",
        gstNumber: gst,
        message,
        whatsappUpdates: whatsappConsent,
      };

      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json().catch(() => null);
        if (!res.ok || !data || data.success !== true) {
          showBookingError(
            `Something went wrong. Please try again, or call ${siteConfig.PUBLIC_PHONE}.`
          );
          return;
        }

        bookingForm.hidden = true;
        if (bookingPlanSummary) bookingPlanSummary.hidden = true;

        if (bookingSuccessText) {
          bookingSuccessText.textContent =
            "Booking received. Thanks for choosing AUBE. Our team will call you within 1 working day.";
        }
        if (bookingSuccessMeta) {
          bookingSuccessMeta.textContent = `${payload.plan} · ${payload.instituteName}`;
        }
        if (bookingSuccess) bookingSuccess.hidden = false;
      } catch {
        showBookingError(
          `Something went wrong. Please try again, or call ${siteConfig.PUBLIC_PHONE}.`
        );
      } finally {
        submitting = false;
        bookSubmitBtn.disabled = false;
        bookSubmitBtn.textContent = "Start booking";
      }
    });

    ["bookPlan", "bookName", "bookOrg", "bookOrgType", "bookCity", "bookPhone", "bookEmail", "bookAgree"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const clear = () => {
        el.classList.remove("input--error");
        hideBookingError();
        const field = el.closest(".field");
        const err = field ? field.querySelector(".field-error") : null;
        if (err) err.textContent = "";
      };
      el.addEventListener("input", clear);
      el.addEventListener("change", clear);
    });
  }

  /* ── Interactive Organisation Use-Case Preview ──────────────────── */
  const SECTOR_DATA = {
    coaching: {
      badge: "Primary pilot",
      greeting:
        "“Namaskaram. Course or batch details gurinchi call chesara? Mee peru, phone number mariyu question cheppagalara?”",
      fields: ["Name", "Phone number", "Course or batch", "Message"],
      followup: "Your staff call back with fees, batch timings and admission details.",
    },
    schools: {
      badge: "Primary pilot",
      greeting:
        "“Namaskaram. Admission, hostel or bus route details kavala? Mee peru, child class mariyu phone number cheppandi.”",
      fields: ["Name", "Phone number", "Class or course", "Message"],
      followup: "Your office team calls back with admission details and timings.",
    },
    other: {
      badge: "Open to all",
      greeting:
        "“Namaskaram. Mee enquiry note cheskuntanu. Mee peru, phone number mariyu message cheppagalara?”",
      fields: ["Name", "Phone number", "Requirement", "Message"],
      followup: "Your staff review the caller's message and call back.",
    },
  };

  const sectorTabs = Array.from(document.querySelectorAll("[data-sector]"));
  const usecasePreview = document.getElementById("usecasePreview");

  function renderSectorPreview(key) {
    if (!usecasePreview) return;
    const s = SECTOR_DATA[key] || SECTOR_DATA.coaching;
    sectorTabs.forEach((btn) => {
      const active = btn.dataset.sector === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    usecasePreview.innerHTML = `
      <div class="output-card">
        <div class="output-card-label">
          <span>Anuradha greeting</span>
          <span>${escapeHtml(s.badge)}</span>
        </div>
        <p>${escapeHtml(s.greeting)}</p>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>Details noted</span>
          <span>Minimal data</span>
        </div>
        <div class="output-fields">
          ${s.fields.map((f) => `<span class="output-field-tag">${escapeHtml(f)}</span>`).join("")}
        </div>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>Next step</span>
          <span>Office callback</span>
        </div>
        <p>${escapeHtml(s.followup)}</p>
      </div>
    `;
  }

  sectorTabs.forEach((btn) => {
    btn.addEventListener("click", () => renderSectorPreview(btn.dataset.sector));
  });
  renderSectorPreview("coaching");

  /* ── Subtle Scroll Reveal ───────────────────────────────────────── */
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }
})();
