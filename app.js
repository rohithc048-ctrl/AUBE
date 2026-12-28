/**
 * AUBE — Landing Page Interactions
 * Includes Outpero-inspired scenario builder & inline sample call preview
 */

(function () {
  "use strict";

  const cfg = window.AUBE_CONFIG || {};
  const dataApi = window.AubeData;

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

  function showToast(message, isError = false) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast${isError ? " toast--error" : ""}`;
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("toast--leaving");
      setTimeout(() => toast.remove(), 240);
    }, 3400);
  }

  /* ── Footer Year & Announcement Dismiss ─────────────────────────── */
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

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

  /* ── Hero Greeting Cycle: Telugu → English → Hindi (2s each) ────── */
  const greetingEl = document.getElementById("greetingCycle");
  if (greetingEl) {
    const GREETINGS = [
      { text: "నమస్కారం", lang: "te" },
      { text: "Hello", lang: "en" },
      { text: "नमस्कार", lang: "hi" },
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

  /* ── Hero "Hear a call" pill jumps & auto-starts preview ────────── */
  const heroHearBtn = document.getElementById("heroHearCallBtn");
  heroHearBtn?.addEventListener("click", () => {
    const target = document.getElementById("hear-a-call");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      const playBtn = document.getElementById("lpPlayBtn");
      if (playBtn && !lpAudioState.isPlaying) {
        playBtn.click();
      }
    }, 550);
  });

  /* ── Interactive Scenario Builder (Outpero-inspired prompt box) ─── */
  const PRESETS = {
    fees: {
      prompt:
        "Answer Intermediate MPC fee & hostel enquiries, ask preferred callback time, and send me a WhatsApp summary.",
      greetingTe:
        "“Namaskaram! Nenu Ananya, AI assistant. MPC fees & hostel details note cheskuntanu — mee peru and best callback time cheppagalara?”",
      greetingEn:
        "“Hello! This is Ananya, your AI assistant. I’d be happy to note your Intermediate MPC fee and hostel enquiry. May I have your name and preferred callback time?”",
      fields: ["Caller Name", "Phone Number", "Course (MPC)", "Hostel Type", "Callback Time"],
      waPreview:
        "New Enquiry: MPC fees & non-AC hostel · Preferred callback saved · Ready inside Owner Dashboard as Status: New.",
    },
    admission: {
      prompt:
        "Handle Class 10 admission enquiries, collect student board & class details, and schedule a counselling callback.",
      greetingTe:
        "“Namaskaram! Class 10 admission details gurinchi call chesara? Student present class and CBSE or State board preference cheppagalara?”",
      greetingEn:
        "“Hello! Thank you for calling about Class 10 admissions. Which board are you considering, and when would you like our counsellor to call you back?”",
      fields: ["Parent Name", "Phone Number", "Board Preference", "Academic Year", "Callback Slot"],
      waPreview:
        "New Enquiry: Class 10 admission · Board & callback window captured · Added to Callback Pending queue.",
    },
    neet: {
      prompt:
        "Capture NEET and JEE coaching batch enquiries, note student class and morning/evening preference, and alert the owner.",
      greetingTe:
        "“Namaskaram! NEET or JEE coaching batch details kosam call chesara? Student class and morning or evening batch preference cheptara?”",
      greetingEn:
        "“Hello! Calling about our NEET or JEE coaching batches? Please share the student’s class and preferred batch timing so our team can follow up.”",
      fields: ["Caller Name", "Phone Number", "Exam (NEET/JEE)", "Batch Slot", "Callback Time"],
      waPreview:
        "New Enquiry: NEET / JEE coaching batch · Batch preference logged · Instant WhatsApp summary delivered.",
    },
    demo: {
      prompt:
        "Book weekend demo class requests, ask student subject interest, and confirm callback before the session.",
      greetingTe:
        "“Namaskaram! Weekend demo class book cheyyala? Student peru and Maths or Physics subject interest cheppagalara?”",
      greetingEn:
        "“Hello! I can note your request for a weekend demo class. Which subject is the student interested in, and what is your best phone number?”",
      fields: ["Caller Name", "Phone Number", "Subject Interest", "Preferred Day", "Visit Reminder"],
      waPreview:
        "New Enquiry: Demo class request · Weekend slot recorded · Ready to move from New → Visit.",
    },
    transport: {
      prompt:
        "Answer school bus transport route enquiries, capture pickup area, and create a same-day route callback reminder.",
      greetingTe:
        "“Namaskaram! School bus route check cheyyala? Mee area / colony peru cheppandi, ma transport team callback chestaru.”",
      greetingEn:
        "“Hello! Calling to check school bus availability? Please tell me your pickup area and phone number so our team can confirm the route.”",
      fields: ["Parent Name", "Phone Number", "Pickup Area", "Student Class", "Callback Time"],
      waPreview:
        "New Enquiry: Transport route check · Pickup location saved · Assigned to Today’s callback list.",
    },
  };

  let activePresetKey = "fees";
  const builderLang = document.getElementById("builderLang");
  const builderInput = document.getElementById("builderInput");
  const builderOutput = document.getElementById("builderOutput");
  const presetBtns = Array.from(document.querySelectorAll(".preset-chip"));
  const previewBtn = document.getElementById("builderPreviewBtn");

  function renderBuilderPreview(customText) {
    if (!builderOutput) return;
    const lang = builderLang?.value || "Telugu-English";
    const base = PRESETS[activePresetKey] || PRESETS.fees;
    const text = (customText ?? builderInput?.value ?? base.prompt).trim();

    // Slightly personalize output if user typed something custom
    const isPresetMatch = text.toLowerCase() === base.prompt.toLowerCase();
    const shortSnippet = text.length > 78 ? `${text.slice(0, 75).trim()}…` : text;

    const greeting = isPresetMatch
      ? lang === "English"
        ? base.greetingEn
        : base.greetingTe
      : lang === "English"
      ? `“Hello! This is Ananya, your AI assistant. I can help note your enquiry about: ${shortSnippet}. May I have your name and best callback time?”`
      : `“Namaskaram! Nenu Ananya, AI assistant. Mee request note cheskuntanu — ${shortSnippet}. Mee peru and callback time cheppagalara?”`;

    const waText = isPresetMatch
      ? base.waPreview
      : `New Enquiry logged from call: “${shortSnippet}” · Callback reminder created · Visible in Dashboard as Status: New.`;

    builderOutput.style.animation = "none";
    void builderOutput.offsetWidth;
    builderOutput.style.animation = "";

    builderOutput.innerHTML = `
      <div class="output-card">
        <div class="output-card-label">
          <span>1. Ananya Speaks</span>
          <span>${escapeHtml(lang)}</span>
        </div>
        <p>${escapeHtml(greeting)}</p>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>2. Saved Automatically</span>
          <span>Dashboard</span>
        </div>
        <div class="output-fields">
          ${base.fields.map((f) => `<span class="output-field-tag">${escapeHtml(f)}</span>`).join("")}
        </div>
        <p style="font-size:0.78rem;color:var(--text-secondary);margin-top:0.2rem;">Pipeline: New → Called → Visit → Joined</p>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>3. WhatsApp Summary</span>
          <span style="color:var(--accent-emerald);">Owner</span>
        </div>
        <p>${escapeHtml(waText)}</p>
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

  builderLang?.addEventListener("change", () => renderBuilderPreview());
  previewBtn?.addEventListener("click", () => {
    renderBuilderPreview();
    showToast("Updated Ananya’s live call flow preview.");
  });

  renderBuilderPreview();

  /* ── Inline Landing Page Sample Call Player ─────────────────────── */
  const lpAudioState = {
    available: null,
    isPlaying: false,
    simSeconds: 0,
    simTimer: null,
  };

  function initLandingCallPlayer() {
    const call = cfg.sampleCall;
    const summaryEl = document.getElementById("lpCallSummary");
    const transcriptEl = document.getElementById("lpTranscriptList");
    const audioEl = document.getElementById("lpSampleAudio");
    const playBtn = document.getElementById("lpPlayBtn");
    const playIcon = document.getElementById("lpPlayIcon");
    const scrubber = document.getElementById("lpScrubber");
    const curLabel = document.getElementById("lpCurTime");
    const totalLabel = document.getElementById("lpTotalTime");
    const fallbackEl = document.getElementById("lpAudioFallback");

    if (!call || !transcriptEl || !audioEl || !playBtn) return;

    if (summaryEl) summaryEl.textContent = call.summary;
    if (scrubber) scrubber.max = String(call.durationSeconds || 102);
    if (totalLabel) totalLabel.textContent = call.duration || "01:42";

    transcriptEl.innerHTML = call.transcript
      .map(
        (line, idx) => `
      <div class="lp-transcript-line${idx === 0 ? " is-active" : ""}" data-lp-sec="${line.seconds}">
        <div class="lp-transcript-meta">
          <span style="color:${line.speaker === "Ananya" ? "var(--accent-pistachio)" : "var(--status-visit)"};font-weight:600;">${escapeHtml(line.speaker)}</span>
          <span style="color:var(--text-muted);">${escapeHtml(line.time)}</span>
        </div>
        <p>${escapeHtml(line.text)}</p>
      </div>`
      )
      .join("");

    const lines = Array.from(transcriptEl.querySelectorAll(".lp-transcript-line"));
    lines.forEach((l, i) => {
      l.style.transitionDelay = `${Math.min(i * 45, 280)}ms`;
    });

    const setIcon = (playing) => {
      lpAudioState.isPlaying = playing;
      playIcon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
        : '<path d="M8 5v14l11-7z"/>';
    };

    const highlight = (sec) => {
      const lines = Array.from(transcriptEl.querySelectorAll(".lp-transcript-line"));
      let activeIdx = 0;
      lines.forEach((l, i) => {
        if (sec >= Number(l.dataset.lpSec || 0)) activeIdx = i;
      });
      lines.forEach((l, i) => l.classList.toggle("is-active", i === activeIdx));
    };

    const stopSim = () => {
      if (lpAudioState.simTimer) {
        clearInterval(lpAudioState.simTimer);
        lpAudioState.simTimer = null;
      }
      setIcon(false);
    };

    audioEl.addEventListener("canplay", () => {
      lpAudioState.available = true;
      fallbackEl.hidden = true;
    });
    audioEl.addEventListener("error", () => {
      lpAudioState.available = false;
      fallbackEl.hidden = false;
    });
    audioEl.addEventListener("timeupdate", () => {
      if (!lpAudioState.available) return;
      scrubber.value = String(Math.floor(audioEl.currentTime));
      curLabel.textContent = formatSeconds(audioEl.currentTime);
      highlight(audioEl.currentTime);
    });
    audioEl.addEventListener("ended", () => setIcon(false));

    fetch(call.audioPath, { method: "HEAD" })
      .then((res) => {
        if (!res.ok) {
          lpAudioState.available = false;
          fallbackEl.hidden = false;
        }
      })
      .catch(() => {
        lpAudioState.available = false;
        fallbackEl.hidden = false;
      });

    playBtn.addEventListener("click", () => {
      if (lpAudioState.available === true) {
        if (audioEl.paused) {
          audioEl.play().catch(() => {
            lpAudioState.available = false;
            fallbackEl.hidden = false;
          });
          setIcon(true);
        } else {
          audioEl.pause();
          setIcon(false);
        }
        return;
      }

      fallbackEl.hidden = false;
      if (lpAudioState.simTimer) {
        stopSim();
        return;
      }
      setIcon(true);
      if (lpAudioState.simSeconds >= call.durationSeconds) lpAudioState.simSeconds = 0;

      lpAudioState.simTimer = setInterval(() => {
        lpAudioState.simSeconds += 1;
        if (lpAudioState.simSeconds >= call.durationSeconds) {
          lpAudioState.simSeconds = call.durationSeconds;
          stopSim();
        }
        scrubber.value = String(lpAudioState.simSeconds);
        curLabel.textContent = formatSeconds(lpAudioState.simSeconds);
        highlight(lpAudioState.simSeconds);
      }, 1000);
    });

    scrubber.addEventListener("input", () => {
      const val = Number(scrubber.value);
      curLabel.textContent = formatSeconds(val);
      highlight(val);
      if (lpAudioState.available === true) audioEl.currentTime = val;
      else lpAudioState.simSeconds = val;
    });

    transcriptEl.querySelectorAll(".lp-transcript-line").forEach((line) => {
      line.addEventListener("click", () => {
        const sec = Number(line.dataset.lpSec || 0);
        scrubber.value = String(sec);
        curLabel.textContent = formatSeconds(sec);
        highlight(sec);
        if (lpAudioState.available === true) audioEl.currentTime = sec;
        else lpAudioState.simSeconds = sec;
      });
    });
  }
  initLandingCallPlayer();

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

  /* ── Demo Booking Form Validation & Confirmation ────────────────── */
  const form = document.getElementById("demoBookingForm");
  const confirmation = document.getElementById("demoConfirmation");
  const confirmSummary = document.getElementById("confirmSummary");
  const bookAnotherBtn = document.getElementById("bookAnotherBtn");

  function setFieldError(inputEl, errEl, message) {
    if (errEl) errEl.textContent = message || "";
    if (inputEl) inputEl.classList.toggle("input--error", Boolean(message));
  }

  function normalizeIndianMobile(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? digits : "";
  }

  let isSubmittingBooking = false;

  if (form) {
    const formErrorBanner = document.getElementById("demoFormError");
    const submitBtn = document.getElementById("demoSubmitBtn");
    const defaultBtnHtml = `Request Demo <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

    const hideFormError = () => {
      if (formErrorBanner) {
        formErrorBanner.textContent = "";
        formErrorBanner.hidden = true;
      }
    };

    const showFormError = (msg) => {
      if (formErrorBanner) {
        formErrorBanner.textContent = msg;
        formErrorBanner.hidden = false;
      }
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmittingBooking) return; // Prevent duplicate double-click submissions

      hideFormError();

      const nameEl = document.getElementById("demoName");
      const phoneEl = document.getElementById("demoPhone");
      const emailEl = document.getElementById("demoEmail");
      const businessEl = document.getElementById("demoBusiness");

      const errName = document.getElementById("errName");
      const errPhone = document.getElementById("errPhone");
      const errEmail = document.getElementById("errEmail");
      const errBusiness = document.getElementById("errBusiness");

      const name = nameEl.value.trim();
      const rawPhone = phoneEl.value.trim();
      const validMobile = normalizeIndianMobile(rawPhone);
      const email = emailEl.value.trim();
      const businessType = businessEl.value;

      let valid = true;

      if (name.length < 2) {
        setFieldError(nameEl, errName, "Please enter your name.");
        valid = false;
      } else {
        setFieldError(nameEl, errName, "");
      }

      if (!validMobile) {
        setFieldError(phoneEl, errPhone, "Enter a valid 10-digit Indian mobile number.");
        valid = false;
      } else {
        setFieldError(phoneEl, errPhone, "");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, errEmail, "Enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, errEmail, "");
      }

      if (!businessType) {
        setFieldError(businessEl, errBusiness, "Please select your business type.");
        valid = false;
      } else {
        setFieldError(businessEl, errBusiness, "");
      }

      if (!valid) {
        showToast("Please fix the highlighted fields before submitting.", true);
        return;
      }

      isSubmittingBooking = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const res = await window.submitDemoBooking({
          name,
          phone: `+91 ${validMobile}`,
          email,
          businessType,
        });

        if (res && res.ok) {
          form.reset();
          hideFormError();
          form.hidden = true;
          confirmation.hidden = false;

          const msgEl = document.getElementById("confirmMessage");
          if (msgEl) {
            msgEl.textContent =
              "Thank you! Your demo request has been sent to the AUBE team. We will contact you shortly to schedule your demo.";
          }

          confirmSummary.innerHTML = `
            <div><span>Name</span><strong>${escapeHtml(res.entry.name)}</strong></div>
            <div><span>Phone</span><strong style="font-family:var(--font-mono);font-size:0.82rem;">${escapeHtml(res.entry.phone)}</strong></div>
            <div><span>Email</span><strong style="font-size:0.82rem;word-break:break-word;">${escapeHtml(res.entry.email)}</strong></div>
            <div><span>Business Type</span><strong>${escapeHtml(res.entry.businessType)}</strong></div>
            <div style="grid-column:1 / -1;"><span>Submitted At</span><strong style="font-family:var(--font-mono);font-size:0.78rem;">${escapeHtml(res.entry.submittedAt)}</strong></div>
          `;
          showToast("Demo request sent successfully!");
        } else {
          // Do NOT clear entered details when sending fails
          const errText =
            (res && res.error) ||
            "Could not send your request right now. Please try again.";
          showFormError(errText);
          showToast(errText, true);
        }
      } catch (err) {
        const fallbackMsg =
          "Unable to send your request right now. Please check your connection and try again.";
        showFormError(fallbackMsg);
        showToast(fallbackMsg, true);
      } finally {
        isSubmittingBooking = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });

    ["demoName", "demoPhone", "demoEmail", "demoBusiness"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        el.classList.remove("input--error");
        hideFormError();
        const err = el.parentElement?.querySelector(".field-error");
        if (err) err.textContent = "";
      });
      el.addEventListener("change", () => {
        el.classList.remove("input--error");
        hideFormError();
        const err = el.parentElement?.querySelector(".field-error");
        if (err) err.textContent = "";
      });
    });
  }

  if (bookAnotherBtn && form && confirmation) {
    bookAnotherBtn.addEventListener("click", () => {
      form.reset();
      confirmation.hidden = true;
      form.hidden = false;
    });
  }

  /* ── Interactive Sector Use-Case Preview ────────────────────────── */
  const SECTOR_DATA = {
    coaching: {
      badge: "Primary Pilot · Live",
      greeting:
        "“Namaskaram! NEET / JEE batch details gurinchi call chesara? Student present class and preferred callback time cheptara?”",
      fields: ["Parent Name", "Phone", "Course / Exam", "Batch Slot", "Callback Time"],
      whatsapp:
        "New Enquiry: Intermediate MPC + JEE coaching · Parent asked for fee sheet & weekend demo · Status: New.",
    },
    schools: {
      badge: "Primary Pilot · Live",
      greeting:
        "“Namaskaram! Admission, hostel, or bus route details kavala? Mee peru and child class cheppandi, ma team callback chestaru.”",
      fields: ["Parent Name", "Phone", "Class Seeking", "Hostel / Bus", "Campus Visit"],
      whatsapp:
        "New Enquiry: Class 10 admission & transport route check · Callback reminder added for today.",
    },
    clinics: {
      badge: "Expanding Next",
      greeting:
        "“Namaskaram! Appointment slot or doctor timing kosam call chesara? Mee peru and preferred consultation time cheppagalara?”",
      fields: ["Patient Name", "Phone", "Department", "Preferred Slot", "Callback"],
      whatsapp:
        "Appointment Enquiry: Evening consultation requested · Saved cleanly for front-desk confirmation.",
    },
    salons: {
      badge: "Expanding Next",
      greeting:
        "“Hello! Service pricing or weekend booking kosam call chesara? Mee name, service, and preferred slot note cheskuntanu.”",
      fields: ["Client Name", "Phone", "Service Type", "Preferred Day", "Slot Time"],
      whatsapp:
        "Booking Enquiry: Weekend slot / bridal package question · Ready for quick confirmation.",
    },
    showrooms: {
      badge: "Expanding Next",
      greeting:
        "“Namaskaram! Model availability, price, or test visit book cheyyala? Mee peru and best callback number cheppandi.”",
      fields: ["Buyer Name", "Phone", "Model / Item", "Visit Window", "Callback"],
      whatsapp:
        "Showroom Enquiry: Price check & walk-in visit requested · Added to sales callback queue.",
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
    usecasePreview.style.animation = "none";
    void usecasePreview.offsetWidth;
    usecasePreview.style.animation = "";
    usecasePreview.innerHTML = `
      <div class="output-card">
        <div class="output-card-label">
          <span>Ananya Greeting</span>
          <span>${escapeHtml(s.badge)}</span>
        </div>
        <p>${escapeHtml(s.greeting)}</p>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>Fields Captured</span>
          <span>Auto-saved</span>
        </div>
        <div class="output-fields">
          ${s.fields.map((f) => `<span class="output-field-tag">${escapeHtml(f)}</span>`).join("")}
        </div>
      </div>
      <div class="output-card">
        <div class="output-card-label">
          <span>WhatsApp Summary</span>
          <span style="color:var(--accent-emerald);">Owner</span>
        </div>
        <p>${escapeHtml(s.whatsapp)}</p>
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
