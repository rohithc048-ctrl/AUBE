/**
 * AUBE — Single Source of Truth Configuration
 * Do not add API keys, secrets, or private credentials here.
 */

const CONFIG = {
  PUBLIC_PHONE: "8125222620",
  PUBLIC_EMAIL: "aubeai3336@gmail.com",
  BOOKING_WEBHOOK_URL:
    "https://aiaube.app.n8n.cloud/webhook/6922fb2d-66b5-4c9a-9ba0-f67e08fdd1c6",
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

window.CONFIG = CONFIG;

(function () {
  window.AUBE_CONFIG = {
    brand: {
      name: "AUBE",
      pronunciation: "Obb",
      meaning: "French for dawn.",
      promise: "No enquiry is forgotten.",
      assistantName: "Anuradha",
      primaryLanguage: "Telugu",
    },

    contact: {
      phone: CONFIG.PUBLIC_PHONE,
      email: CONFIG.PUBLIC_EMAIL,
      instagramHandle: "@aubeai",
      instagramUrl: "https://instagram.com/aubeai",
    },

    colours: {
      bgBase: "#ffffff",
      bgSurface: "#ffffff",
      bgElevated: "#f7f8f7",
      textPrimary: "#111111",
      textSecondary: "#5a635e",
      accentPistachio: "#2f7d5f",
      accentSeaweed: "#2f7d5f",
      accentEmerald: "#238a62",
      visitSand: "#9a6430",
      overdueCoral: "#b93d3d",
    },

    /* ── Sample Call ────────────────────────────────────────────────── */
    sampleCall: {
      label: "Sample call",
      duration: "01:02",
      durationSeconds: 62,
      language: "Telugu",
      audioPath: CONFIG.SAMPLE_AUDIO,
      summary:
        "Sample call about Intermediate MPC admission, fee details, AC and non-AC hostel options, and bus route enquiry.",
      transcript: [
        {
          startTime: 0,
          speaker: "Anuradha",
          text: "Namaskaram. Mee institute ki swagatam. Nenu Anuradha, AI assistant matladutunnanu. Mee peru cheppagalara? Nenu meeku ela sahayam cheyagalanu?",
        },
        {
          startTime: 9,
          speaker: "Parent",
          text: "Hi, naa peru Lakshmi. Maa abbai 10th class complete chestunnadu. Intermediate MPC fees, hostel details kavali.",
        },
        {
          startTime: 18,
          speaker: "Anuradha",
          text: "Tappakunda Lakshmi garu, note cheskuntanu. MPC fee details tho paatu AC mariyu non-AC hostel details kuda maa team call chesi cheptaru. Meeku transport facility kuda kavala?",
        },
        {
          startTime: 31,
          speaker: "Parent",
          text: "Avunu, memu Palakollu nunchi vastam. Bus route unda? Fees mottham detail ga cheppagalara?",
        },
        {
          startTime: 38,
          speaker: "Anuradha",
          text: "Artham ayindi. Palakollu bus route, fee details, hostel charges anni check chesi maa team ee roju evening 4:30 lopu meeku call chestaru. Meeru call chesina number ke callback cheyala?",
        },
        {
          startTime: 52,
          speaker: "Parent",
          text: "Avunu, ide number ki call cheyandi.",
        },
        {
          startTime: 55,
          speaker: "Anuradha",
          text: "Sare Lakshmi garu, mee details save chesanu. Maa team twaralo meeku call chestaru. Dhanyavadalu.",
        },
      ],
    },
  };

  /* Apply dark-theme colour tokens from config.js to CSS custom properties */
  const root = document.documentElement;
  const c = window.AUBE_CONFIG.colours;
  if (root && c) {
    if (c.bgBase) root.style.setProperty("--bg-base", c.bgBase);
    if (c.bgSurface) root.style.setProperty("--bg-surface", c.bgSurface);
    if (c.bgElevated) root.style.setProperty("--bg-elevated", c.bgElevated);
    if (c.textPrimary) root.style.setProperty("--text-primary", c.textPrimary);
    if (c.textSecondary) root.style.setProperty("--text-secondary", c.textSecondary);
    if (c.accentPistachio) root.style.setProperty("--accent-pistachio", c.accentPistachio);
    if (c.accentSeaweed) root.style.setProperty("--accent-seaweed", c.accentSeaweed);
    if (c.accentEmerald) root.style.setProperty("--accent-emerald", c.accentEmerald);
    if (c.visitSand) root.style.setProperty("--status-visit", c.visitSand);
    if (c.overdueCoral) root.style.setProperty("--status-overdue", c.overdueCoral);
  }
})();
