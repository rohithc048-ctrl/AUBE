/**
 * AUBE — Owner Dashboard Controller
 * Connects UI views cleanly to window.AubeData & window.AubeAuth.
 */

(function () {
  "use strict";

  const auth = window.AubeAuth;
  const data = window.AubeData;
  const cfg = window.AUBE_CONFIG || {};

  /* ── Protect route (redirects to login.html when demo auth required) ── */
  const session = auth.requireAuth();
  if (!session) return;

  /* ── App State ──────────────────────────────────────────────────── */
  const state = {
    view: "dashboard",
    enquiries: [],
    search: "",
    statusFilter: "All",
    sortBy: "newest",
    selectedId: null,
    settings: data.getSettings(),
    audio: {
      available: null, // null = checking, true = playable, false = missing
      isSimPlaying: false,
      simSeconds: 0,
      simTimer: null,
    },
  };

  /* ── Helpers ────────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");
  }

  function badgeClass(status) {
    return (
      {
        New: "status-badge--new",
        Called: "status-badge--called",
        Visit: "status-badge--visit",
        Joined: "status-badge--joined",
      }[status] || "status-badge--neutral"
    );
  }

  function showToast(msg, isError = false) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const t = document.createElement("div");
    t.className = `toast${isError ? " toast--error" : ""}`;
    t.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.classList.add("toast--leaving");
      setTimeout(() => t.remove(), 240);
    }, 3200);
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  /* ── Sidebar & Navigation ───────────────────────────────────────── */
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");

  function setSidebarOpen(open) {
    sidebar.classList.toggle("is-open", open);
    sidebarBackdrop.classList.toggle("is-open", open);
  }

  mobileMenuBtn?.addEventListener("click", () => setSidebarOpen(true));
  sidebarCloseBtn?.addEventListener("click", () => setSidebarOpen(false));
  sidebarBackdrop?.addEventListener("click", () => setSidebarOpen(false));

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === `view-${viewName}`);
    });
    setSidebarOpen(false);
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("quickCallbacksBtn")?.addEventListener("click", () => switchView("callbacks"));
  document.getElementById("quickRecordingsBtn")?.addEventListener("click", () => switchView("recordings"));
  document.getElementById("seeAllCbBtn")?.addEventListener("click", () => switchView("callbacks"));

  /* Logout */
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    auth.logout();
    window.location.href = "login.html";
  });

  /* Apply Business & Owner Info */
  function applyHeaderIdentity() {
    const biz = state.settings.businessName || cfg.businessName;
    const owner = state.settings.ownerName || session.ownerName || cfg.ownerName;
    const firstName = owner.split(" ")[0] || owner;

    const bizEl = document.getElementById("topbarBusinessName");
    const ownerEl = document.getElementById("topbarOwnerName");
    const avatarEl = document.getElementById("ownerAvatarInitials");
    const greetEl = document.getElementById("greetingName");
    const dateEl = document.getElementById("todayDateLabel");

    if (bizEl) bizEl.textContent = biz;
    if (ownerEl) ownerEl.textContent = owner;
    if (avatarEl) avatarEl.textContent = initials(owner);
    if (greetEl) greetEl.textContent = firstName;

    if (dateEl) {
      const hour = new Date().getHours();
      const greetPrefix = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      const heading = document.getElementById("dashHeading");
      if (heading) heading.innerHTML = `${greetPrefix}, <span id="greetingName">${escapeHtml(firstName)}</span>`;
      const niceDate = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      dateEl.textContent = `${niceDate} · No enquiry is forgotten.`;
    }
  }

  /* ── Filtering & Sorting ────────────────────────────────────────── */
  function getFilteredEnquiries(ignoreStatus = false) {
    const q = state.search.trim().toLowerCase();
    let list = [...state.enquiries];

    if (!ignoreStatus && state.statusFilter !== "All") {
      list = list.filter((e) => e.status === state.statusFilter);
    }

    if (q) {
      list = list.filter(
        (e) =>
          String(e.name).toLowerCase().includes(q) ||
          String(e.phone).toLowerCase().includes(q) ||
          String(e.enquiry).toLowerCase().includes(q) ||
          String(e.category || "").toLowerCase().includes(q)
      );
    }

    if (state.sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sortBy === "callback") {
      list.sort((a, b) => new Date(a.callbackTime || 0) - new Date(b.callbackTime || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return list;
  }

  /* ── Search Bindings ────────────────────────────────────────────── */
  const globalSearch = document.getElementById("globalSearchInput");
  const enquiriesSearch = document.getElementById("enquiriesSearchInput");

  function syncSearch(val) {
    state.search = val;
    if (globalSearch && globalSearch.value !== val) globalSearch.value = val;
    if (enquiriesSearch && enquiriesSearch.value !== val) enquiriesSearch.value = val;
    renderCurrentView();
  }

  globalSearch?.addEventListener("input", (e) => {
    syncSearch(e.target.value);
    if (state.view !== "dashboard" && state.view !== "enquiries") {
      switchView("enquiries");
    }
  });
  enquiriesSearch?.addEventListener("input", (e) => syncSearch(e.target.value));

  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderEnquiriesView();
  });

  // "/" keyboard shortcut focuses global search
  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      globalSearch?.focus();
    }
    if (e.key === "Escape") {
      closeDetailDrawer();
      setSidebarOpen(false);
    }
  });

  /* ── Metrics & Sidebar Badges ───────────────────────────────────── */
  function computeMetrics() {
    const all = state.enquiries;
    const total = all.length;
    const newCount = all.filter((e) => e.status === "New").length;
    const calledCount = all.filter((e) => e.status === "Called").length;
    const visitCount = all.filter((e) => e.status === "Visit").length;
    const joinedCount = all.filter((e) => e.status === "Joined").length;

    const overdue = all.filter((e) => data.getCallbackBucket(e) === "overdue");
    const today = all.filter((e) => data.getCallbackBucket(e) === "today");
    const upcoming = all.filter((e) => data.getCallbackBucket(e) === "upcoming");
    const callbackPending = overdue.length + today.length + upcoming.length;
    const conversion = total ? Math.round((joinedCount / total) * 100) : 0;

    return {
      total,
      newCount,
      calledCount,
      visitCount,
      joinedCount,
      overdue,
      today,
      upcoming,
      callbackPending,
      conversion,
    };
  }

  function updateSidebarBadges(m) {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setText("navTotalBadge", m.total);
    setText("navCallbackBadge", m.callbackPending);
    setText("navVisitsBadge", m.visitCount);
    setText("navJoinedBadge", m.joinedCount);
  }

  /* ── Shared Status Chips Renderer ───────────────────────────────── */
  function renderStatusChips(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const statuses = ["All", "New", "Called", "Visit", "Joined"];
    const counts = {
      All: state.enquiries.length,
      New: state.enquiries.filter((e) => e.status === "New").length,
      Called: state.enquiries.filter((e) => e.status === "Called").length,
      Visit: state.enquiries.filter((e) => e.status === "Visit").length,
      Joined: state.enquiries.filter((e) => e.status === "Joined").length,
    };

    el.innerHTML = statuses
      .map(
        (st) => `
      <button type="button" class="chip${state.statusFilter === st ? " is-active" : ""}" data-status-filter="${st}" role="tab" aria-selected="${state.statusFilter === st}">
        <span>${st}</span>
        <span class="chip-count">${counts[st]}</span>
      </button>`
      )
      .join("");

    el.querySelectorAll("[data-status-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.statusFilter = btn.dataset.statusFilter;
        renderCurrentView();
      });
    });
  }

  /* ── Shared Enquiries Table + Mobile Cards Renderer ─────────────── */
  function renderEnquiries(containerId, rows) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!rows.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <h3>No matching enquiries</h3>
          <p>Nothing matched your current search or status filter. Clear filters to view every sample enquiry.</p>
          <button type="button" class="btn btn-secondary btn-sm" data-clear-filters="true">Clear filters</button>
        </div>
      `;
      container.querySelector("[data-clear-filters]")?.addEventListener("click", () => {
        state.statusFilter = "All";
        syncSearch("");
      });
      return;
    }

    const cbClass = (bucket) =>
      bucket === "overdue"
        ? "cell-cb--overdue"
        : bucket === "today"
        ? "cell-cb--today"
        : bucket === "completed"
        ? "cell-cb--done"
        : "";

    const cbPrefix = (bucket) =>
      bucket === "overdue"
        ? "Overdue · "
        : bucket === "completed"
        ? "Done · "
        : "";

    const desktopRows = rows
      .map((r) => {
        const bucket = data.getCallbackBucket(r);
        const cbText = data.formatCallbackTime(r.callbackTime);
        return `
          <tr data-open-id="${escapeHtml(r.id)}" tabindex="0" aria-label="Open details for ${escapeHtml(r.name)}">
            <td>
              <div class="cell-person">
                <span class="person-avatar" aria-hidden="true">${escapeHtml(initials(r.name))}</span>
                <div>
                  <div class="person-name">${escapeHtml(r.name)}</div>
                  <div class="person-sub">${escapeHtml(r.id)} · ${escapeHtml(r.category || "Enquiry")}</div>
                </div>
              </div>
            </td>
            <td class="cell-phone">${escapeHtml(r.phone)}</td>
            <td style="color:var(--text-secondary);max-width:220px;">${escapeHtml(r.enquiry)}</td>
            <td><span class="status-badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span></td>
            <td class="cell-cb ${cbClass(bucket)}">${escapeHtml(cbPrefix(bucket) + cbText)}</td>
            <td style="color:var(--text-secondary);font-size:0.83rem;">${escapeHtml(r.result || "—")}</td>
            <td>
              <div class="row-actions">
                ${
                  bucket !== "completed" && r.status !== "Joined"
                    ? `<button type="button" class="btn btn-secondary btn-xs" data-done-id="${escapeHtml(r.id)}" title="Mark callback done">Done</button>`
                    : ""
                }
                <button type="button" class="btn btn-ghost btn-xs" data-open-id="${escapeHtml(r.id)}">View</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    const mobileCards = rows
      .map((r) => {
        const bucket = data.getCallbackBucket(r);
        const cbText = data.formatCallbackTime(r.callbackTime);
        return `
          <article class="m-enq-card" data-open-id="${escapeHtml(r.id)}">
            <div class="m-enq-top">
              <div class="cell-person">
                <span class="person-avatar" aria-hidden="true">${escapeHtml(initials(r.name))}</span>
                <div>
                  <div class="person-name">${escapeHtml(r.name)}</div>
                  <div class="person-sub">${escapeHtml(r.phone)}</div>
                </div>
              </div>
              <span class="status-badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span>
            </div>
            <div style="font-size:0.88rem;color:var(--text-primary);">${escapeHtml(r.enquiry)}</div>
            <div class="m-enq-meta">
              <div>
                <span>Callback</span>
                <strong class="${cbClass(bucket)}" style="font-weight:500;">${escapeHtml(cbPrefix(bucket) + cbText)}</strong>
              </div>
              <div>
                <span>Result</span>
                <strong style="font-weight:500;color:var(--text-secondary);">${escapeHtml(r.result || "—")}</strong>
              </div>
            </div>
            <div style="display:flex;gap:0.5rem;">
              ${
                bucket !== "completed" && r.status !== "Joined"
                  ? `<button type="button" class="btn btn-secondary btn-xs" data-done-id="${escapeHtml(r.id)}">Mark Done</button>`
                  : ""
              }
              <button type="button" class="btn btn-ghost btn-xs" data-open-id="${escapeHtml(r.id)}">Open details →</button>
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Enquiry</th>
              <th>Status</th>
              <th>Callback Time</th>
              <th>Result</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${desktopRows}</tbody>
        </table>
      </div>
      <div class="mobile-cards">${mobileCards}</div>
    `;

    // Bind row & button interactions
    container.querySelectorAll("[data-done-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        handleCompleteCallback(btn.dataset.doneId);
      });
    });

    container.querySelectorAll("[data-open-id]").forEach((el) => {
      el.addEventListener("click", () => openDetailDrawer(el.dataset.openId));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetailDrawer(el.dataset.openId);
        }
      });
    });
  }

  /* ── View 1: Dashboard Overview ─────────────────────────────────── */
  function renderDashboardView() {
    const m = computeMetrics();
    updateSidebarBadges(m);

    const kpiGrid = document.getElementById("kpiGrid");
    if (kpiGrid) {
      const kpis = [
        {
          label: "Total Enquiries",
          value: m.total,
          sub: `${m.calledCount} followed up`,
          targetView: "enquiries",
          filter: "All",
          iconClass: "",
          icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>',
        },
        {
          label: "New Enquiries",
          value: m.newCount,
          sub: "Captured by Ananya",
          targetView: "enquiries",
          filter: "New",
          iconClass: "",
          icon: '<path d="M12 5v14M5 12h14"/>',
        },
        {
          label: "Callback Pending",
          value: m.callbackPending,
          sub: `${m.overdue.length} overdue now`,
          targetView: "callbacks",
          filter: null,
          iconClass: "kpi-icon--overdue",
          icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        },
        {
          label: "Visits Scheduled",
          value: m.visitCount,
          sub: "Campus & demo slots",
          targetView: "visits",
          filter: null,
          iconClass: "kpi-icon--visit",
          icon: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        },
        {
          label: "Joined",
          value: m.joinedCount,
          sub: "Confirmed admissions",
          targetView: "joined",
          filter: null,
          iconClass: "",
          icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
        },
        {
          label: "Conversion",
          value: `${m.conversion}%`,
          sub: "Joined / total sample",
          targetView: "reports",
          filter: null,
          iconClass: "",
          icon: '<path d="m3 17 6-6 4 4 8-8"/><path d="M17 7h4v4"/>',
        },
      ];

      kpiGrid.innerHTML = kpis
        .map(
          (k) => `
        <button type="button" class="kpi-card" data-jump-view="${k.targetView}" data-jump-filter="${k.filter || ""}">
          <div class="kpi-card-top">
            <span class="kpi-label">${escapeHtml(k.label)}</span>
            <span class="kpi-icon ${k.iconClass}" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${k.icon}</svg>
            </span>
          </div>
          <div class="kpi-value">${escapeHtml(k.value)}</div>
          <div class="kpi-sub">${escapeHtml(k.sub)}</div>
        </button>`
        )
        .join("");

      kpiGrid.querySelectorAll(".kpi-card").forEach((card) => {
        card.addEventListener("click", () => {
          if (card.dataset.jumpFilter) state.statusFilter = card.dataset.jumpFilter;
          switchView(card.dataset.jumpView);
        });
      });
    }

    // Pipeline strip
    const pipe = document.getElementById("pipelineStrip");
    if (pipe) {
      const denom = Math.max(m.total, 1);
      const stages = [
        { name: "New", count: m.newCount, cls: "progress-fill--new" },
        { name: "Called", count: m.calledCount, cls: "progress-fill--called" },
        { name: "Visit", count: m.visitCount, cls: "progress-fill--visit" },
        { name: "Joined", count: m.joinedCount, cls: "progress-fill--joined" },
      ];
      pipe.innerHTML = stages
        .map(
          (s) => `
        <div class="pipeline-stage">
          <div class="pipeline-stage-top">
            <span style="color:var(--text-secondary);">${s.name}</span>
            <strong>${s.count} (${Math.round((s.count / denom) * 100)}%)</strong>
          </div>
          <div class="progress-track"><div class="progress-fill ${s.cls}" style="width:${Math.round((s.count / denom) * 100)}%;"></div></div>
        </div>`
        )
        .join("");
    }

    renderStatusChips("overviewStatusChips");
    const rows = getFilteredEnquiries();
    renderEnquiries("overviewTableContainer", rows);

    // Priority callbacks rail
    const prioEl = document.getElementById("overviewPriorityCallbacks");
    if (prioEl) {
      const priority = [...m.overdue, ...m.today].slice(0, 4);
      if (!priority.length) {
        prioEl.innerHTML = `<div style="font-size:0.88rem;color:var(--accent-pistachio);padding:0.8rem 0;">✓ All overdue and today’s callbacks are cleared!</div>`;
      } else {
        prioEl.innerHTML = priority
          .map((item) => {
            const isOverdue = data.getCallbackBucket(item) === "overdue";
            return `
            <div class="mini-cb-row">
              <div style="min-width:0;">
                <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(item.name)}</div>
                <div style="font-size:0.78rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.enquiry)}</div>
                <div style="font-family:var(--font-mono);font-size:0.71rem;margin-top:0.2rem;color:${isOverdue ? "var(--status-overdue)" : "var(--status-visit)"};">
                  ${isOverdue ? "OVERDUE · " : "TODAY · "}${escapeHtml(data.formatCallbackTime(item.callbackTime))}
                </div>
              </div>
              <div style="display:flex;gap:0.4rem;flex-shrink:0;">
                <button type="button" class="btn btn-secondary btn-xs" data-quick-done="${escapeHtml(item.id)}">Done</button>
              </div>
            </div>`;
          })
          .join("");

        prioEl.querySelectorAll("[data-quick-done]").forEach((btn) => {
          btn.addEventListener("click", () => handleCompleteCallback(btn.dataset.quickDone));
        });
      }
    }

    // Latest WhatsApp Summary preview
    const waEl = document.getElementById("overviewWhatsappPreview");
    if (waEl && state.enquiries.length) {
      const latest = [...state.enquiries].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )[0];
      waEl.innerHTML = `
        <div class="wa-summary-card">
          <div class="wa-summary-header">
            <span>${escapeHtml(cfg.contact?.whatsappPreviewSender || "AUBE • Ananya AI")}</span>
            <span>Just now</span>
          </div>
          <div>
            <strong>New Enquiry Captured</strong><br/>
            Name: <strong>${escapeHtml(latest.name)}</strong><br/>
            Phone: <span style="font-family:var(--font-mono);">${escapeHtml(latest.phone)}</span><br/>
            Enquiry: ${escapeHtml(latest.enquiry)}<br/>
            Callback: <strong>${escapeHtml(data.formatCallbackTime(latest.callbackTime))}</strong>
          </div>
          <div style="padding-top:0.4rem;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
            <span class="status-badge ${badgeClass(latest.status)}">${escapeHtml(latest.status)}</span>
            <button type="button" class="btn btn-ghost btn-xs" id="openLatestWaBtn">Open enquiry →</button>
          </div>
        </div>
      `;
      document.getElementById("openLatestWaBtn")?.addEventListener("click", () => openDetailDrawer(latest.id));
    }
  }

  /* ── View 2: Full Enquiries ─────────────────────────────────────── */
  function renderEnquiriesView() {
    renderStatusChips("allStatusChips");
    const rows = getFilteredEnquiries();
    renderEnquiries("allTableContainer", rows);
  }

  /* ── View 3: Callback Pending ───────────────────────────────────── */
  function renderCallbacksView() {
    const m = computeMetrics();
    document.getElementById("overdueSummaryBadge").textContent = `${m.overdue.length} Overdue`;
    document.getElementById("todaySummaryBadge").textContent = `${m.today.length} Today`;
    document.getElementById("upcomingSummaryBadge").textContent = `${m.upcoming.length} Upcoming`;

    const container = document.getElementById("callbacksContainer");
    if (!container) return;

    const groups = [
      {
        title: "Overdue Callbacks",
        badge: "status-badge--overdue",
        items: m.overdue.sort((a, b) => new Date(a.callbackTime) - new Date(b.callbackTime)),
        cardCls: "cb-card--overdue",
      },
      {
        title: "Today’s Callbacks",
        badge: "status-badge--visit",
        items: m.today.sort((a, b) => new Date(a.callbackTime) - new Date(b.callbackTime)),
        cardCls: "",
      },
      {
        title: "Upcoming Callbacks",
        badge: "status-badge--called",
        items: m.upcoming.sort((a, b) => new Date(a.callbackTime) - new Date(b.callbackTime)),
        cardCls: "",
      },
    ];

    const totalPending = m.overdue.length + m.today.length + m.upcoming.length;
    if (!totalPending) {
      container.innerHTML = `
        <div class="panel">
          <div class="empty-state">
            <div class="empty-icon">✓</div>
            <h3>All callbacks completed</h3>
            <p>Every scheduled parent follow-up has been handled. Reset demo data in Settings if you want to replay the queue.</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = groups
      .filter((g) => g.items.length > 0)
      .map(
        (g) => `
      <div>
        <div class="cb-group-head">
          <h2 style="font-size:1.1rem;">${g.title}</h2>
          <span class="status-badge ${g.badge}">${g.items.length}</span>
        </div>
        <div class="cb-grid">
          ${g.items
            .map(
              (item) => `
            <article class="cb-card ${g.cardCls}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;">
                <div>
                  <div style="font-weight:600;font-size:1rem;">${escapeHtml(item.name)}</div>
                  <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(item.phone)}</div>
                </div>
                <span class="status-badge ${badgeClass(item.status)}">${escapeHtml(item.status)}</span>
              </div>
              <div style="font-size:0.88rem;color:var(--text-primary);">${escapeHtml(item.enquiry)}</div>
              <div style="font-family:var(--font-mono);font-size:0.76rem;color:var(--text-muted);">
                Scheduled: <strong style="color:var(--text-primary);">${escapeHtml(data.formatCallbackTime(item.callbackTime))}</strong>
              </div>
              <div class="cb-card-actions">
                <a class="btn btn-secondary btn-xs" href="tel:${escapeHtml(item.phone.replace(/\s+/g, ""))}">Call</a>
                <button type="button" class="btn btn-primary btn-xs" data-cb-done="${escapeHtml(item.id)}">Mark Done</button>
                <button type="button" class="btn btn-ghost btn-xs" data-cb-edit="${escapeHtml(item.id)}">Edit time</button>
              </div>
            </article>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("");

    container.querySelectorAll("[data-cb-done]").forEach((b) => {
      b.addEventListener("click", () => handleCompleteCallback(b.dataset.cbDone));
    });
    container.querySelectorAll("[data-cb-edit]").forEach((b) => {
      b.addEventListener("click", () => openDetailDrawer(b.dataset.cbEdit));
    });
  }

  /* ── View 4 & 5: Visits & Joined ────────────────────────────────── */
  function renderVisitsView() {
    const m = computeMetrics();
    const visits = state.enquiries.filter((e) => e.status === "Visit");
    const visitPool = m.visitCount + m.joinedCount;
    const visitToJoin = visitPool ? Math.round((m.joinedCount / visitPool) * 100) : 0;

    document.getElementById("visitsSummaryStrip").innerHTML = `
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Scheduled Visits</span><strong>${m.visitCount}</strong></div><div class="progress-track"><div class="progress-fill progress-fill--visit" style="width:${Math.round((m.visitCount / Math.max(m.total, 1)) * 100)}%;"></div></div></div>
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Converted to Joined</span><strong>${m.joinedCount}</strong></div><div class="progress-track"><div class="progress-fill progress-fill--joined" style="width:${Math.round((m.joinedCount / Math.max(m.total, 1)) * 100)}%;"></div></div></div>
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Visit → Joined Rate</span><strong>${visitToJoin}%</strong></div><div class="progress-track"><div class="progress-fill progress-fill--joined" style="width:${visitToJoin}%;"></div></div></div>
    `;

    const container = document.getElementById("visitsContainer");
    if (!visits.length) {
      container.innerHTML = `<div class="panel" style="grid-column:1/-1;"><div class="empty-state"><h3>No active visits scheduled</h3><p>Move any enquiry to <strong>Visit</strong> inside its detail drawer to track campus tours here.</p></div></div>`;
      return;
    }

    container.innerHTML = visits
      .map(
        (v) => `
      <article class="cb-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;">
          <div>
            <div style="font-weight:600;font-size:1.02rem;">${escapeHtml(v.name)}</div>
            <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(v.phone)}</div>
          </div>
          <span class="status-badge status-badge--visit">Visit</span>
        </div>
        <div style="font-size:0.89rem;">${escapeHtml(v.enquiry)}</div>
        <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(v.notes || "")}</div>
        <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--status-visit);">Slot: ${escapeHtml(data.formatCallbackTime(v.callbackTime))}</div>
        <div class="cb-card-actions">
          <button type="button" class="btn btn-primary btn-xs" data-mark-joined="${escapeHtml(v.id)}">Mark Joined</button>
          <button type="button" class="btn btn-secondary btn-xs" data-open-visit="${escapeHtml(v.id)}">Open Details</button>
        </div>
      </article>`
      )
      .join("");

    container.querySelectorAll("[data-mark-joined]").forEach((b) => {
      b.addEventListener("click", () => {
        const updated = data.updateStatus(b.dataset.markJoined, "Joined");
        if (updated) {
          state.enquiries = updated;
          showToast("Marked as Joined! Conversion metrics updated.");
          renderCurrentView();
        }
      });
    });
    container.querySelectorAll("[data-open-visit]").forEach((b) => {
      b.addEventListener("click", () => openDetailDrawer(b.dataset.openVisit));
    });
  }

  function renderJoinedView() {
    const m = computeMetrics();
    const joined = state.enquiries.filter((e) => e.status === "Joined");
    document.getElementById("joinedSummaryStrip").innerHTML = `
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Total Joined</span><strong>${m.joinedCount}</strong></div><div class="progress-track"><div class="progress-fill progress-fill--joined" style="width:${Math.min(100, m.joinedCount * 16)}%;"></div></div></div>
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Overall Conversion</span><strong>${m.conversion}%</strong></div><div class="progress-track"><div class="progress-fill progress-fill--joined" style="width:${m.conversion}%;"></div></div></div>
      <div class="pipeline-stage"><div class="pipeline-stage-top"><span>Active Pipeline Left</span><strong>${m.total - m.joinedCount}</strong></div><div class="progress-track"><div class="progress-fill progress-fill--new" style="width:${Math.round(((m.total - m.joinedCount) / Math.max(m.total, 1)) * 100)}%;"></div></div></div>
    `;

    const container = document.getElementById("joinedContainer");
    if (!joined.length) {
      container.innerHTML = `<div class="panel" style="grid-column:1/-1;"><div class="empty-state"><h3>No joined students yet</h3><p>Mark completed visits as <strong>Joined</strong> to see them appear here.</p></div></div>`;
      return;
    }

    container.innerHTML = joined
      .map(
        (j) => `
      <article class="cb-card" style="border-color:rgba(27,138,95,0.32);background:linear-gradient(180deg,rgba(218,244,231,0.55),var(--bg-surface));">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;">
          <div>
            <div style="font-weight:600;font-size:1.02rem;">${escapeHtml(j.name)}</div>
            <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(j.phone)}</div>
          </div>
          <span class="status-badge status-badge--joined">Joined</span>
        </div>
        <div style="font-size:0.89rem;">${escapeHtml(j.enquiry)}</div>
        <div style="font-size:0.83rem;color:var(--accent-pistachio);">${escapeHtml(j.result || "Enrolled")}</div>
        <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(j.notes || "")}</div>
        <div class="cb-card-actions">
          <button type="button" class="btn btn-secondary btn-xs" data-open-joined="${escapeHtml(j.id)}">View Record</button>
        </div>
      </article>`
      )
      .join("");

    container.querySelectorAll("[data-open-joined]").forEach((b) => {
      b.addEventListener("click", () => openDetailDrawer(b.dataset.openJoined));
    });
  }

  /* ── View 6: Call Recordings (Graceful Audio Fallback + Preview) ── */
  let recordingsInitialized = false;
  function renderRecordingsView() {
    if (recordingsInitialized) return;
    recordingsInitialized = true;

    const call = cfg.sampleCall;
    if (!call) return;

    const card = document.getElementById("recordingPlayerCard");
    const transcriptEl = document.getElementById("transcriptList");

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;">
        <div>
          <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-pistachio);">${escapeHtml(call.id)} · ${escapeHtml(call.language)}</span>
          <h2 style="margin-top:0.25rem;font-size:1.35rem;">${escapeHtml(call.callerName)}</h2>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-top:0.2rem;">${escapeHtml(call.enquiry)}</p>
        </div>
        <span class="status-badge status-badge--joined">${escapeHtml(call.sentiment)}</span>
      </div>

      <div class="player-meta-grid">
        <div class="meta-tile"><span>Duration</span><strong style="font-family:var(--font-mono);">${escapeHtml(call.duration)}</strong></div>
        <div class="meta-tile"><span>Called</span><strong>${escapeHtml(call.dateLabel)}</strong></div>
        <div class="meta-tile"><span>Result</span><strong style="color:var(--accent-pistachio);">Saved ✓</strong></div>
      </div>

      <div class="audio-controls-box">
        <audio id="sampleAudioEl" preload="metadata" src="${escapeHtml(call.audioPath)}"></audio>
        <div class="audio-row">
          <button type="button" class="play-circle" id="audioPlayBtn" aria-label="Play call recording">
            <svg id="audioPlayIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </button>
          <div class="scrubber-wrap">
            <input type="range" class="scrubber" id="audioScrubber" min="0" max="${call.durationSeconds}" value="0" aria-label="Call timeline" />
            <div class="timecodes">
              <span id="audioCurrentTime">00:00</span>
              <span id="audioTotalTime">${escapeHtml(call.duration)}</span>
            </div>
          </div>
        </div>
        <div class="audio-fallback-note" id="audioFallbackNote" hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;margin-top:2px;"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          <span>No audio file detected at <code style="font-family:var(--font-mono);">${escapeHtml(call.audioPath)}</code> yet. Press Play to preview the interactive Telugu-English transcript timeline, or drop your MP3 in the project root.</span>
        </div>
      </div>

      <div>
        <div class="drawer-section-label">AI Summary</div>
        <p style="font-size:0.9rem;line-height:1.62;color:var(--text-secondary);">${escapeHtml(call.summary)}</p>
      </div>

      <div class="wa-summary-card">
        <div class="wa-summary-header">
          <span>Extracted Enquiry Result</span>
          <span>${escapeHtml(call.result)}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.55rem;font-size:0.82rem;">
          <div><span style="color:var(--text-muted);display:block;font-size:0.7rem;">CALLER</span><strong>${escapeHtml(call.extracted.caller)}</strong></div>
          <div><span style="color:var(--text-muted);display:block;font-size:0.7rem;">PHONE</span><strong style="font-family:var(--font-mono);">${escapeHtml(call.extracted.phone)}</strong></div>
          <div><span style="color:var(--text-muted);display:block;font-size:0.7rem;">STUDENT</span><strong>${escapeHtml(call.extracted.student)}</strong></div>
          <div><span style="color:var(--text-muted);display:block;font-size:0.7rem;">CALLBACK</span><strong>${escapeHtml(call.extracted.preferredCallback)}</strong></div>
        </div>
      </div>
    `;

    transcriptEl.innerHTML = call.transcript
      .map(
        (line, idx) => `
      <div class="transcript-line${idx === 0 ? " is-active" : ""}" data-sec="${line.seconds}">
        <div class="transcript-line-head">
          <span class="${line.speaker === "Ananya" ? "speaker-ananya" : "speaker-caller"}">${escapeHtml(line.speaker)}</span>
          <span style="color:var(--text-muted);">${escapeHtml(line.time)}</span>
        </div>
        <p>${escapeHtml(line.text)}</p>
      </div>`
      )
      .join("");

    const audioEl = document.getElementById("sampleAudioEl");
    const playBtn = document.getElementById("audioPlayBtn");
    const playIcon = document.getElementById("audioPlayIcon");
    const scrubber = document.getElementById("audioScrubber");
    const curLabel = document.getElementById("audioCurrentTime");
    const fallbackNote = document.getElementById("audioFallbackNote");

    function setPlayingIcon(playing) {
      playIcon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
        : '<path d="M8 5v14l11-7z"/>';
    }

    function highlightTranscript(sec) {
      const lines = Array.from(transcriptEl.querySelectorAll(".transcript-line"));
      let activeIdx = 0;
      lines.forEach((l, i) => {
        if (sec >= Number(l.dataset.sec || 0)) activeIdx = i;
      });
      lines.forEach((l, i) => l.classList.toggle("is-active", i === activeIdx));
    }

    function stopSim() {
      state.audio.isSimPlaying = false;
      if (state.audio.simTimer) {
        clearInterval(state.audio.simTimer);
        state.audio.simTimer = null;
      }
      setPlayingIcon(false);
    }

    audioEl.addEventListener("canplay", () => {
      state.audio.available = true;
      fallbackNote.hidden = true;
      if (Number.isFinite(audioEl.duration)) {
        scrubber.max = String(Math.floor(audioEl.duration));
        document.getElementById("audioTotalTime").textContent = formatSeconds(audioEl.duration);
      }
    });

    audioEl.addEventListener("error", () => {
      state.audio.available = false;
      fallbackNote.hidden = false;
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!state.audio.available) return;
      scrubber.value = String(Math.floor(audioEl.currentTime));
      curLabel.textContent = formatSeconds(audioEl.currentTime);
      highlightTranscript(audioEl.currentTime);
    });

    audioEl.addEventListener("ended", () => setPlayingIcon(false));

    // Probe missing audio file immediately without throwing console noise
    fetch(call.audioPath, { method: "HEAD" })
      .then((res) => {
        if (!res.ok) {
          state.audio.available = false;
          fallbackNote.hidden = false;
        }
      })
      .catch(() => {
        state.audio.available = false;
        fallbackNote.hidden = false;
      });

    playBtn.addEventListener("click", () => {
      if (state.audio.available === true) {
        if (audioEl.paused) {
          audioEl.play().catch(() => {
            state.audio.available = false;
            fallbackNote.hidden = false;
          });
          setPlayingIcon(true);
        } else {
          audioEl.pause();
          setPlayingIcon(false);
        }
        return;
      }

      // Transcript timeline preview fallback
      fallbackNote.hidden = false;
      if (state.audio.isSimPlaying) {
        stopSim();
        return;
      }
      state.audio.isSimPlaying = true;
      setPlayingIcon(true);
      if (state.audio.simSeconds >= call.durationSeconds) state.audio.simSeconds = 0;

      state.audio.simTimer = setInterval(() => {
        state.audio.simSeconds += 1;
        if (state.audio.simSeconds >= call.durationSeconds) {
          state.audio.simSeconds = call.durationSeconds;
          stopSim();
        }
        scrubber.value = String(state.audio.simSeconds);
        curLabel.textContent = formatSeconds(state.audio.simSeconds);
        highlightTranscript(state.audio.simSeconds);
      }, 1000);
    });

    scrubber.addEventListener("input", () => {
      const val = Number(scrubber.value);
      curLabel.textContent = formatSeconds(val);
      highlightTranscript(val);
      if (state.audio.available === true) {
        audioEl.currentTime = val;
      } else {
        state.audio.simSeconds = val;
      }
    });

    transcriptEl.querySelectorAll(".transcript-line").forEach((line) => {
      line.addEventListener("click", () => {
        const sec = Number(line.dataset.sec || 0);
        scrubber.value = String(sec);
        curLabel.textContent = formatSeconds(sec);
        highlightTranscript(sec);
        if (state.audio.available === true) {
          audioEl.currentTime = sec;
        } else {
          state.audio.simSeconds = sec;
        }
      });
    });
  }

  /* ── View 7: Reports ────────────────────────────────────────────── */
  function renderReportsView() {
    const m = computeMetrics();
    const rep = cfg.sampleMonthlyReport || {
      callsAnswered: 68,
      callbacksCompleted: 41,
      avgResponseTime: "42 sec",
      weeklyActivity: [],
    };

    const grid = document.getElementById("reportsKpiGrid");
    if (grid) {
      const items = [
        { label: "Calls Answered", value: rep.callsAnswered, sub: "Sample monthly total" },
        { label: "Callbacks Completed", value: rep.callbacksCompleted, sub: "Sample monthly total" },
        { label: "Active Visits", value: m.visitCount, sub: "From current rows" },
        { label: "Joined", value: m.joinedCount, sub: `${m.conversion}% conversion` },
        { label: "Avg Response", value: rep.avgResponseTime, sub: "Sample metric" },
      ];
      grid.innerHTML = items
        .map(
          (k) => `
        <div class="kpi-card" style="cursor:default;">
          <div class="kpi-label">${escapeHtml(k.label)}</div>
          <div class="kpi-value">${escapeHtml(k.value)}</div>
          <div class="kpi-sub">${escapeHtml(k.sub)}</div>
        </div>`
        )
        .join("");
    }

    // Weekly vertical bar chart
    const chartEl = document.getElementById("weeklyBarChart");
    if (chartEl) {
      const weeks = rep.weeklyActivity || [];
      const maxVal = Math.max(1, ...weeks.flatMap((w) => [w.enquiries, w.callbacks]));
      chartEl.innerHTML = weeks
        .map(
          (w) => `
        <div class="bar-col">
          <div class="bar-pair">
            <div class="bar bar--enq" style="height:${Math.round((w.enquiries / maxVal) * 100)}%;" title="${w.label}: ${w.enquiries} enquiries"></div>
            <div class="bar bar--cb" style="height:${Math.round((w.callbacks / maxVal) * 100)}%;" title="${w.label}: ${w.callbacks} callbacks"></div>
          </div>
          <span class="bar-label">${escapeHtml(w.label)}</span>
        </div>`
        )
        .join("");
    }

    // Live pipeline funnel
    const funnelEl = document.getElementById("funnelBarList");
    if (funnelEl) {
      const total = Math.max(m.total, 1);
      const steps = [
        { label: "New Enquiries", count: m.newCount, cls: "progress-fill--new" },
        { label: "Called", count: m.calledCount, cls: "progress-fill--called" },
        { label: "Visit Scheduled", count: m.visitCount, cls: "progress-fill--visit" },
        { label: "Joined", count: m.joinedCount, cls: "progress-fill--joined" },
      ];
      funnelEl.innerHTML = steps
        .map(
          (s) => `
        <div class="h-bar-row">
          <div class="h-bar-top">
            <span>${escapeHtml(s.label)}</span>
            <strong>${s.count} (${Math.round((s.count / total) * 100)}%)</strong>
          </div>
          <div class="progress-track" style="height:9px;"><div class="progress-fill ${s.cls}" style="width:${Math.round((s.count / total) * 100)}%;"></div></div>
        </div>`
        )
        .join("");
    }

    // Category breakdown
    const catEl = document.getElementById("categoryBarList");
    if (catEl) {
      const counts = {};
      state.enquiries.forEach((e) => {
        const key = e.category || "General";
        counts[key] = (counts[key] || 0) + 1;
      });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const maxCat = Math.max(1, sorted[0]?.[1] || 1);
      catEl.innerHTML = sorted
        .map(
          ([cat, cnt]) => `
        <div class="h-bar-row">
          <div class="h-bar-top">
            <span>${escapeHtml(cat)}</span>
            <strong>${cnt}</strong>
          </div>
          <div class="progress-track" style="height:8px;"><div class="progress-fill progress-fill--new" style="width:${Math.round((cnt / maxCat) * 100)}%;"></div></div>
        </div>`
        )
        .join("");
    }
  }

  /* ── Export CSV ─────────────────────────────────────────────────── */
  function exportCsv() {
    const headers = ["ID", "Name", "Phone", "Enquiry", "Category", "Status", "Callback Time", "Result", "Notes"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = state.enquiries.map((e) =>
      [e.id, e.name, e.phone, e.enquiry, e.category, e.status, data.formatCallbackTime(e.callbackTime), e.result, e.notes]
        .map(esc)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aube-enquiries-demo.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported current enquiries to CSV.");
  }
  document.getElementById("exportCsvBtn1")?.addEventListener("click", exportCsv);
  document.getElementById("exportCsvBtn2")?.addEventListener("click", exportCsv);

  /* ── View 8: Settings ───────────────────────────────────────────── */
  function renderSettingsView() {
    document.getElementById("setBusinessName").value = state.settings.businessName;
    document.getElementById("setOwnerName").value = state.settings.ownerName;
    document.getElementById("setWhatsappToggle").checked = Boolean(state.settings.whatsappSummary);
    document.getElementById("setReminderToggle").checked = Boolean(state.settings.callbackReminders);
  }

  document.getElementById("settingsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const biz = document.getElementById("setBusinessName").value.trim();
    const owner = document.getElementById("setOwnerName").value.trim();
    if (!biz || !owner) {
      showToast("Business name and owner name cannot be empty.", true);
      return;
    }
    state.settings = data.saveSettings({
      businessName: biz,
      ownerName: owner,
      whatsappSummary: document.getElementById("setWhatsappToggle").checked,
      callbackReminders: document.getElementById("setReminderToggle").checked,
    });
    applyHeaderIdentity();
    const flag = document.getElementById("settingsSavedFlag");
    if (flag) {
      flag.hidden = false;
      setTimeout(() => (flag.hidden = true), 3000);
    }
    showToast("Settings saved locally.");
  });

  const resetBtn = document.getElementById("resetDemoBtn");
  const resetArea = document.getElementById("resetActionArea");
  const confirmArea = document.getElementById("resetConfirmArea");

  resetBtn?.addEventListener("click", () => {
    resetArea.hidden = true;
    confirmArea.hidden = false;
  });
  document.getElementById("cancelResetBtn")?.addEventListener("click", () => {
    confirmArea.hidden = true;
    resetArea.hidden = false;
  });
  document.getElementById("confirmResetBtn")?.addEventListener("click", () => {
    state.enquiries = data.resetDemoData();
    state.settings = data.getSettings();
    state.statusFilter = "All";
    syncSearch("");
    applyHeaderIdentity();
    renderSettingsView();
    confirmArea.hidden = true;
    resetArea.hidden = false;
    showToast("Demo data restored to defaults from config.js.");
  });

  /* ── Detail Drawer Actions ──────────────────────────────────────── */
  const drawer = document.getElementById("detailDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  function openDetailDrawer(id) {
    const item = state.enquiries.find((e) => e.id === id);
    if (!item) return;
    state.selectedId = id;

    document.getElementById("drawerId").textContent = item.id;
    document.getElementById("drawerName").textContent = item.name;
    document.getElementById("drawerEnquiry").textContent = item.enquiry;
    document.getElementById("drawerPhone").textContent = item.phone;
    document.getElementById("drawerClass").textContent = item.studentClass || item.category || "—";
    document.getElementById("drawerSource").textContent = item.source || "Ananya AI Call";
    document.getElementById("drawerDuration").textContent = item.callDuration || "—";
    document.getElementById("drawerCallLink").href = `tel:${item.phone.replace(/\s+/g, "")}`;
    document.getElementById("drawerResultInput").value = item.result || "";
    document.getElementById("drawerNotesInput").value = item.notes || "";
    document.getElementById("drawerCallbackInput").value = data.toDatetimeLocalValue(item.callbackTime);

    const badge = document.getElementById("drawerStatusBadge");
    badge.className = `status-badge ${badgeClass(item.status)}`;
    badge.textContent = item.status;

    const bucket = data.getCallbackBucket(item);
    const cbHint = document.getElementById("drawerCbStatusHint");
    const doneBtn = document.getElementById("drawerCompleteCbBtn");
    if (bucket === "completed") {
      cbHint.textContent = "Callback completed.";
      cbHint.style.color = "var(--accent-pistachio)";
      doneBtn.disabled = true;
      doneBtn.textContent = "Callback Done ✓";
    } else if (bucket === "overdue") {
      cbHint.textContent = `Overdue — was due ${data.formatCallbackTime(item.callbackTime)}`;
      cbHint.style.color = "var(--status-overdue)";
      doneBtn.disabled = false;
      doneBtn.textContent = "Mark Callback Done";
    } else {
      cbHint.textContent = `Current: ${data.formatCallbackTime(item.callbackTime)}`;
      cbHint.style.color = "var(--text-muted)";
      doneBtn.disabled = false;
      doneBtn.textContent = "Mark Callback Done";
    }

    document.querySelectorAll("#drawerStatusStepper .stepper-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.status === item.status);
    });

    document.getElementById("drawerWhatsappText").innerHTML =
      `Caller: <strong>${escapeHtml(item.name)}</strong> (${escapeHtml(item.phone)})<br/>` +
      `Enquiry: ${escapeHtml(item.enquiry)}<br/>` +
      `Callback: <strong>${escapeHtml(data.formatCallbackTime(item.callbackTime))}</strong>`;

    drawer.classList.add("is-open");
    drawerBackdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDetailDrawer() {
    drawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    state.selectedId = null;
  }

  document.getElementById("drawerCloseBtn")?.addEventListener("click", closeDetailDrawer);
  document.getElementById("drawerCancelBtn")?.addEventListener("click", closeDetailDrawer);
  drawerBackdrop?.addEventListener("click", closeDetailDrawer);

  document.getElementById("drawerCopyPhoneBtn")?.addEventListener("click", () => {
    const phone = document.getElementById("drawerPhone").textContent;
    if (!phone) return;
    navigator.clipboard?.writeText(phone).catch(() => {});
    showToast(`Copied ${phone}`);
  });

  document.querySelectorAll("#drawerStatusStepper .stepper-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.selectedId) return;
      const newStatus = btn.dataset.status;
      const updated = data.updateStatus(state.selectedId, newStatus);
      if (updated) {
        state.enquiries = updated;
        showToast(`Status updated to ${newStatus}.`);
        renderCurrentView();
        openDetailDrawer(state.selectedId);
      }
    });
  });

  document.getElementById("drawerCompleteCbBtn")?.addEventListener("click", () => {
    if (!state.selectedId) return;
    handleCompleteCallback(state.selectedId, true);
  });

  document.getElementById("drawerSaveCbBtn")?.addEventListener("click", () => {
    if (!state.selectedId) return;
    const raw = document.getElementById("drawerCallbackInput").value;
    if (!raw) {
      showToast("Pick a valid callback date and time.", true);
      return;
    }
    const iso = new Date(raw).toISOString();
    const updated = data.updateCallbackTime(state.selectedId, iso);
    if (updated) {
      state.enquiries = updated;
      showToast("Callback time updated.");
      renderCurrentView();
      openDetailDrawer(state.selectedId);
    }
  });

  document.getElementById("drawerSaveDetailsBtn")?.addEventListener("click", () => {
    if (!state.selectedId) return;
    const result = document.getElementById("drawerResultInput").value.trim();
    const notes = document.getElementById("drawerNotesInput").value.trim();
    const updated = data.updateEnquiryDetails(state.selectedId, { result, notes });
    if (updated) {
      state.enquiries = updated;
      showToast("Notes & result saved.");
      renderCurrentView();
      closeDetailDrawer();
    }
  });

  function handleCompleteCallback(id, refreshDrawer = false) {
    const updated = data.completeCallback(id);
    if (!updated) return;
    state.enquiries = updated;
    showToast("Callback marked completed.");
    renderCurrentView();
    if (refreshDrawer && state.selectedId === id) {
      openDetailDrawer(id);
    }
  }

  /* ── Render Dispatcher ──────────────────────────────────────────── */
  function renderCurrentView() {
    const m = computeMetrics();
    updateSidebarBadges(m);
    switch (state.view) {
      case "dashboard":
        renderDashboardView();
        break;
      case "enquiries":
        renderEnquiriesView();
        break;
      case "callbacks":
        renderCallbacksView();
        break;
      case "visits":
        renderVisitsView();
        break;
      case "joined":
        renderJoinedView();
        break;
      case "recordings":
        renderRecordingsView();
        break;
      case "reports":
        renderReportsView();
        break;
      case "settings":
        renderSettingsView();
        break;
    }
  }

  /* ── Bootstrap ──────────────────────────────────────────────────── */
  async function init() {
    applyHeaderIdentity();
    state.enquiries = await window.loadEnquiries();
    renderCurrentView();
  }

  init();
})();
