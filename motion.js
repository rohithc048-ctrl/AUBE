/**
 * AUBE — Premium Motion Engine (All Pages)
 * ------------------------------------------------------------------
 * Adds subtle, silky, GPU-accelerated interactions across
 * Landing Page, Owner Login, and Owner Dashboard:
 *   1. Letter-by-letter kinetic reveal + cursor ripple wave
 *   2. Cursor-following seaweed-green silk halo & web parallax
 *   3. Card cursor spotlight sheen + gentle 3D tilt
 *   4. Magnetic buttons
 *   5. Smooth page entry/exit transformation & scroll progress line
 *
 * Automatically simplifies on touch devices and respects
 * prefers-reduced-motion: reduce.
 */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ── 1. Smooth Page Entry Transformation ────────────────────────── */
  const html = document.documentElement;
  const isLandingIntroPending = html.classList.contains("intro-pending");

  if (!isLandingIntroPending) {
    html.classList.add("m-page-enter");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        html.classList.add("m-page-ready");
      });
    });
  } else {
    html.classList.add("m-page-ready");
  }

  if (reducedMotion) {
    html.classList.remove("intro-pending", "intro-glow-on", "intro-u-glow", "intro-fading", "intro-ink-dark", "intro-nav-in", "intro-hero-in");
    return;
  }

  /* Intercept same-origin page transitions (index ↔ login ↔ dashboard) */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = link.getAttribute("href") || "";
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:") ||
      link.target === "_blank"
    ) {
      return;
    }
    const isLocalPage = /^(index\.html|login\.html|dashboard\.html|\.\/)?(\?.*)?(#.*)?$/i.test(href) || href.endsWith(".html");
    if (!isLocalPage || /^https?:\/\//i.test(href)) return;

    e.preventDefault();
    document.documentElement.classList.add("m-page-leaving");
    setTimeout(() => {
      window.location.href = href;
    }, 200);
  });

  /* ── 2. Scroll Progress Silk Line ───────────────────────────────── */
  const progressBar = document.createElement("div");
  progressBar.className = "m-scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, pct / 100))})`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ── 3. Spider Web Parallax (Smooth rAF — idle-stopped, zero stutter) ── */
  const webBg = document.querySelector(".dawn-grid-bg");
  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.3;
  let curX = targetX;
  let curY = targetY;
  let webRaf = null;

  function renderWebParallax() {
    webRaf = null;
    if (!webBg || html.classList.contains("intro-pending")) return;
    curX += (targetX - curX) * 0.09;
    curY += (targetY - curY) * 0.09;
    const nx = (curX / window.innerWidth - 0.5) * -14;
    const ny = (curY / window.innerHeight - 0.5) * -10;
    const sy = Math.min(22, window.scrollY * 0.02);
    webBg.style.transform = `translate3d(${nx.toFixed(2)}px, ${(ny - sy).toFixed(2)}px, 0) scale(1.02)`;
    if (Math.abs(targetX - curX) > 0.25 || Math.abs(targetY - curY) > 0.25) {
      webRaf = requestAnimationFrame(renderWebParallax);
    }
  }

  if (webBg) {
    if (!isTouch) {
      window.addEventListener(
        "pointermove",
        (e) => {
          targetX = e.clientX;
          targetY = e.clientY;
          if (!webRaf && !html.classList.contains("intro-pending")) {
            webRaf = requestAnimationFrame(renderWebParallax);
          }
        },
        { passive: true }
      );
      window.addEventListener(
        "scroll",
        () => {
          if (!webRaf && !html.classList.contains("intro-pending")) {
            webRaf = requestAnimationFrame(renderWebParallax);
          }
        },
        { passive: true }
      );
    } else {
      let mRaf = null;
      const updateMobileWeb = () => {
        mRaf = null;
        if (html.classList.contains("intro-pending")) return;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = window.scrollY / max;
        const ny = (p - 0.5) * -20;
        const nx = Math.sin(p * Math.PI * 2) * 6;
        webBg.style.transform = `translate3d(${nx.toFixed(2)}px, ${ny.toFixed(2)}px, 0) scale(1.02)`;
      };
      window.addEventListener(
        "scroll",
        () => {
          if (!mRaf) mRaf = requestAnimationFrame(updateMobileWeb);
        },
        { passive: true }
      );
      updateMobileWeb();
    }
  }

  /* ── 4. Left-to-Right Typing Reveal & Clean Cursor Letter Wave ──── */
  const HEADING_SELECTOR =
    ".hero-title, .section-title, .login-headline-block h1, .login-card-head h2, .view-title";

  const WIPE_SELECTOR =
    ".hero-business-statement, .section-desc, .login-headline-block p, .view-subtitle";

  function splitElementText(el) {
    if (!el || el.dataset.mSplit === "true") return;
    // Skip elements containing dynamic inner IDs we shouldn't disturb (e.g. dashboard greeting span)
    if (el.querySelector("[id]")) return;
    // Skip kinetic multi-line headings that already animate by masked line
    if (el.classList.contains("kinetic-title") && el.querySelector(".k-line")) {
      el.dataset.mSplit = "true";
      bindLetterWave(el);
      return;
    }

    const originalText = el.textContent.replace(/\s+/g, " ").trim();
    if (!originalText) return;
    el.setAttribute("aria-label", originalText);
    el.dataset.mSplit = "true";
    el.classList.add("m-split-heading");

    // Adaptive per-character step so short and medium headings type briskly (~0.8s–1.4s total)
    const totalChars = originalText.length;
    const stepMs = Math.max(14, Math.min(34, Math.round(1150 / Math.max(totalChars, 1))));
    el.style.setProperty("--step-ms", `${stepMs}ms`);

    let charIndex = 0;

    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        const parts = node.nodeValue.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
          } else {
            const word = document.createElement("span");
            word.className = "m-word";
            word.setAttribute("aria-hidden", "true");
            for (const ch of part) {
              const span = document.createElement("span");
              span.className = "m-char";
              span.textContent = ch;
              span.style.setProperty("--ci", String(charIndex++));
              word.appendChild(span);
            }
            frag.appendChild(word);
          }
        });
        return frag;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        clone.setAttribute("aria-hidden", "true");
        // Keep accent/gradient letters descender-safe and typed cleanly left-to-right
        if (node.classList.contains("hero-title-glow") || node.classList.contains("accent-text")) {
          const text = node.textContent;
          for (const ch of text) {
            const span = document.createElement("span");
            span.className = "m-char m-char--accent";
            span.textContent = ch === " " ? "\u00A0" : ch;
            span.style.setProperty("--ci", String(charIndex++));
            clone.appendChild(span);
          }
          return clone;
        }
        Array.from(node.childNodes).forEach((child) => {
          clone.appendChild(processNode(child));
        });
        return clone;
      }

      return document.createTextNode("");
    }

    const children = Array.from(el.childNodes);
    el.innerHTML = "";
    children.forEach((child) => {
      el.appendChild(processNode(child));
    });

    bindLetterWave(el);
  }

  /* Locked-placement letter wave: rAF-batched (zero layout thrash), works on desktop & mobile */
  function bindLetterWave(heading) {
    let waveRaf = null;
    let lastX = 0;
    let lastY = 0;

    const flushWave = () => {
      waveRaf = null;
      if (!heading.classList.contains("m-letters-in")) return;
      const chars = Array.from(heading.querySelectorAll(".m-char"));
      if (!chars.length) return;
      const radius = isTouch ? 70 : 88;

      // Batch DOM reads first
      const rects = chars.map((ch) => ch.getBoundingClientRect());
      // Then apply writes together (zero layout thrash)
      chars.forEach((ch, i) => {
        const rect = rects[i];
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dist = Math.hypot(lastX - cx, lastY - cy);
        if (dist < radius) {
          const strength = 1 - dist / radius;
          const lift = -(strength * 3).toFixed(2);
          ch.style.transform = `translate3d(0, ${lift}px, 0)`;
          ch.classList.add("is-wave");
        } else if (ch.classList.contains("is-wave")) {
          ch.style.transform = "";
          ch.classList.remove("is-wave");
        }
      });
    };

    const scheduleWave = (mx, my) => {
      lastX = mx;
      lastY = my;
      if (!waveRaf) waveRaf = requestAnimationFrame(flushWave);
    };

    const resetWave = () => {
      if (waveRaf) {
        cancelAnimationFrame(waveRaf);
        waveRaf = null;
      }
      heading.querySelectorAll(".m-char.is-wave").forEach((ch) => {
        ch.style.transform = "";
        ch.classList.remove("is-wave");
      });
    };

    heading.addEventListener("pointermove", (e) => scheduleWave(e.clientX, e.clientY), { passive: true });
    heading.addEventListener("pointerleave", resetWave);
    heading.addEventListener(
      "touchmove",
      (e) => {
        const t = e.touches && e.touches[0];
        if (t) scheduleWave(t.clientX, t.clientY);
      },
      { passive: true }
    );
    heading.addEventListener("touchend", () => setTimeout(resetWave, 200), { passive: true });
  }

  /* Apply true letter-by-letter left-to-right typing to headings */
  const headings = Array.from(document.querySelectorAll(HEADING_SELECTOR));
  headings.forEach(splitElementText);

  /* Apply smooth left-to-right typing wipe to body statements & descriptions */
  const wipeEls = Array.from(document.querySelectorAll(WIPE_SELECTOR));
  wipeEls.forEach((el) => {
    if (el.querySelector("[id]")) return;
    el.classList.add("m-type-wipe");
    if (el.classList.contains("hero-business-statement")) {
      el.style.setProperty("--wipe-delay", "180ms");
      el.style.setProperty("--wipe-dur", "1050ms");
    }
  });

  // Reveal above-the-fold headings immediately (or right after intro finishes)
  const revealImmediately = () => {
    headings.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        el.classList.add("m-letters-in");
      }
    });
  };

  /**
   * playAubeIntro()
   * ----------------------------------------------------------------
   * Landing-page-only single-element butter-smooth opening (~2.55s):
   *   1. Uses the EXACT real navbar logo (#aubeWordmark inside #navbarBrand).
   *   2. Positions it dead-center on a deep-black backdrop via pure GPU transform.
   *   3. Smoothly reveals left-to-right (clip-path) with softly growing green U glow.
   *   4. Holds 600ms in the center.
   *   5. Glides seamlessly to native transform(0,0) scale(1) in top-left navbar.
   *   6. Simultaneously dissolves backdrop, darkens A/B/E smoothly for light theme,
   *      and fades in navbar items + hero content.
   *   7. Stores flag in sessionStorage so repeat refreshes skip the long intro.
   */
  function playAubeIntro() {
    const backdrop = document.getElementById("aubeIntroBackdrop");
    const wordmark = document.getElementById("aubeWordmark");

    // Only run on landing page when pre-paint check enabled it
    if (!backdrop || !wordmark || !html.classList.contains("intro-pending") || reducedMotion) {
      html.classList.remove("intro-pending", "intro-ready", "intro-glow-on", "intro-u-glow", "intro-fading", "intro-ink-dark", "intro-nav-in", "intro-hero-in");
      requestAnimationFrame(() => requestAnimationFrame(revealImmediately));
      return;
    }

    // Ensure starting viewport is locked cleanly at top before measuring navbar coordinates
    window.scrollTo(0, 0);

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      wordmark.style.transform = "";
      wordmark.style.clipPath = "";
      wordmark.style.transition = "";
      wordmark.style.opacity = "";
      html.classList.remove(
        "intro-pending",
        "intro-ready",
        "intro-glow-on",
        "intro-u-glow",
        "intro-fading",
        "intro-ink-dark",
        "intro-nav-in",
        "intro-hero-in"
      );
      requestAnimationFrame(() => requestAnimationFrame(revealImmediately));
    };

    // Absolute failsafe: never trap user on intro screen if anything interrupts
    const failsafe = setTimeout(cleanup, 4900);

    // Measure native navbar resting center coordinates responsively (desktop/tablet/mobile)
    const rect = wordmark.getBoundingClientRect();
    const nativeCx = rect.left + rect.width / 2;
    const nativeCy = rect.top + rect.height / 2;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Responsive scale targeting a bold, refined center hero wordmark (never clips on 320px-390px mobile!)
    const targetCenterWidth = Math.min(vw * 0.66, 460);
    const maxSafeScale = (vw - 48) / Math.max(rect.width, 1);
    const startScale = Math.max(1.5, Math.min(3.45, maxSafeScale, targetCenterWidth / Math.max(rect.width, 1)));

    const dx = vw / 2 - nativeCx;
    const dy = vh / 2 - nativeCy;

    // Pin exact element dead-center & hidden L→R before exposing it (zero top-left flash!)
    wordmark.style.transition = "none";
    wordmark.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${startScale.toFixed(3)})`;
    wordmark.style.clipPath = "inset(-0.25em 100% -0.35em -0.1em)";
    void wordmark.offsetWidth;
    // Now that coordinates are locked in center, allow it to become visible for L→R reveal
    html.classList.add("intro-ready");
    void wordmark.offsetWidth;

    // Escape or click skips gracefully without trapping focus
    const onSkip = () => {
      clearTimeout(failsafe);
      cleanup();
    };
    backdrop.addEventListener("click", onSkip, { once: true });
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") onSkip();
      },
      { once: true }
    );

    // 1. (0.05s – 0.81s) Smooth left-to-right typography reveal on pure white + soft seaweed U glow
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        html.classList.add("intro-glow-on");
        wordmark.style.transition = "clip-path 760ms cubic-bezier(0.22, 1, 0.36, 1)";
        wordmark.style.clipPath = "inset(-0.25em -0.25em -0.35em -0.1em)";
        setTimeout(() => html.classList.add("intro-u-glow"), 280);
      });
    });

    // 2. (0.81s – 1.86s) Hold complete AUBE logo clearly in centre (1.05s)
    // 3. (1.86s – 3.44s) Butter-smooth glide (1.58s) directly to top-left navbar slot
    setTimeout(() => {
      if (cleaned) return;
      wordmark.style.transition = "transform 1580ms cubic-bezier(0.22, 1, 0.36, 1)";
      wordmark.style.transform = "translate3d(0px, 0px, 0px) scale(1)";

      // Softly fade white backdrop & bring in seaweed webs + navbar as logo nears top-left
      setTimeout(() => {
        if (cleaned) return;
        html.classList.add("intro-fading", "intro-nav-in");
      }, 1020);

      // Fade & rise hero content smoothly right after logo arrives top-left
      setTimeout(() => {
        if (cleaned) return;
        html.classList.add("intro-hero-in");
        revealImmediately();
      }, 1300);

      // Complete (~3.65s total), unlock scrolling & restore normal interactive DOM
      setTimeout(() => {
        clearTimeout(failsafe);
        cleanup();
      }, 1790);
    }, 1860);
  }

  playAubeIntro();

  if ("IntersectionObserver" in window) {
    const hObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !html.classList.contains("intro-pending")) {
            entry.target.classList.add("m-letters-in");
            hObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "40px 0px -10px 0px" }
    );
    headings.forEach((el) => hObs.observe(el));
  } else {
    headings.forEach((el) => el.classList.add("m-letters-in"));
  }

  // Re-trigger left-to-right typing cleanly when switching dashboard sidebar views
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest(".nav-item[data-view]");
    if (!navBtn) return;
    const viewName = navBtn.dataset.view;
    setTimeout(() => {
      const panel = document.getElementById(`view-${viewName}`);
      if (!panel) return;
      panel.querySelectorAll(".view-title, .view-subtitle").forEach((el) => {
        el.classList.remove("m-letters-in");
        void el.offsetWidth;
        el.classList.add("m-letters-in");
      });
    }, 30);
  });

  /* ── 5. Subtle 3D Card Tilt on Hover (No Green Background Glow) ─── */
  const CARD_SELECTOR = [
    ".kpi-card",
    ".step-card",
    ".feature-card",
    ".audience-card",
    ".cb-card",
    ".output-card",
  ].join(", ");

  if (!isTouch) {
    let tiltRaf = null;
    let tiltCard = null;
    let tiltX = 0;
    let tiltY = 0;

    document.addEventListener(
      "pointermove",
      (e) => {
        const card = e.target.closest(CARD_SELECTOR);
        if (!card) return;
        tiltCard = card;
        tiltX = e.clientX;
        tiltY = e.clientY;
        if (!tiltRaf) {
          tiltRaf = requestAnimationFrame(() => {
            tiltRaf = null;
            if (!tiltCard) return;
            const rect = tiltCard.getBoundingClientRect();
            const px = ((tiltX - rect.left) / rect.width - 0.5) * 2;
            const py = ((tiltY - rect.top) / rect.height - 0.5) * 2;
            tiltCard.style.transition = "transform 110ms ease-out";
            tiltCard.style.transform = `perspective(900px) rotateX(${(-py * 2.2).toFixed(2)}deg) rotateY(${(px * 2.4).toFixed(2)}deg) translateY(-3px)`;
            tiltCard.dataset.mTilted = "true";
          });
        }
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerout",
      (e) => {
        const card = e.target.closest(CARD_SELECTOR);
        if (!card || card.contains(e.relatedTarget)) return;
        if (card.dataset.mTilted === "true") {
          card.style.transition = "transform 360ms cubic-bezier(0.16, 1, 0.3, 1)";
          card.style.transform = "";
          delete card.dataset.mTilted;
          if (tiltCard === card) tiltCard = null;
        }
      },
      true
    );

    /* ── 6. Magnetic Cursor Pull on Primary Buttons ────────────────── */
    const MAGNETIC_SELECTOR = ".btn-primary, .voice-pill-play, .lp-play-btn, .play-circle, .announce-cta";

    document.addEventListener("pointermove", (e) => {
      const btn = e.target.closest(MAGNETIC_SELECTOR);
      if (!btn || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.20;
      const cx = Math.max(-6, Math.min(6, dx));
      const cy = Math.max(-5, Math.min(5, dy));
      btn.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
    });

    document.addEventListener(
      "pointerout",
      (e) => {
        const btn = e.target.closest(MAGNETIC_SELECTOR);
        if (!btn || btn.contains(e.relatedTarget)) return;
        btn.style.transform = "";
      },
      true
    );
  }
})();
