/**
 * AUBE — Single Source of Truth Configuration
 * ------------------------------------------------------------------
 * Edit this file to customize branding, colours, pricing, demo login,
 * sample enquiries, sample call transcript, or future API endpoints.
 *
 * Pronounced: "Obb" (French for "dawn / first light")
 * Promise:    "No enquiry is forgotten."
 */

(function () {
  /**
   * Helper to build ISO timestamps relative to the current date so that
   * Overdue / Today / Upcoming callback queues always stay realistic.
   */
  function relativeISO(dayOffset, hour, minute) {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  /**
   * Returns an ISO timestamp later TODAY (guaranteed to stay inside today's
   * calendar window and ahead of current time so the "Today" bucket always
   * has realistic items regardless of when the demo is opened).
   */
  function laterTodayISO(minutesAhead, preferredHour, preferredMinute) {
    const now = new Date();
    const preferred = new Date();
    preferred.setHours(preferredHour, preferredMinute, 0, 0);
    if (preferred.getTime() > now.getTime() + 25 * 60 * 1000) {
      return preferred.toISOString();
    }
    const endOfToday = new Date();
    endOfToday.setHours(23, 55, 0, 0);
    const candidate = new Date(now.getTime() + minutesAhead * 60 * 1000);
    return (candidate < endOfToday ? candidate : endOfToday).toISOString();
  }

  window.AUBE_CONFIG = {
    /* ── Brand & Identity ─────────────────────────────────────────── */
    brand: {
      name: "AUBE",
      pronunciation: "Obb",
      meaning: "Dawn / first light in French",
      promise: "No enquiry is forgotten.",
      assistantName: "Ananya",
      primaryLanguage: "Telugu-English",
    },

    businessName: "Sri Chaitanya Vision Academy",
    businessSubtitle: "Coaching & Senior Secondary Demo Workspace",
    ownerName: "Raghavendra Rao",
    ownerRole: "Founder / Owner",

    /* ── Contact & Social ─────────────────────────────────────────── */
    contact: {
      instagramHandle: "@aubeai",
      instagramUrl: "https://instagram.com/aubeai",
      email: "aubeai3336@gmail.com",
      phone: "8125222620",
      phoneDisplay: "+91 81252 22620",
      whatsappUrl: "https://wa.me/918125222620",
      city: "Hyderabad, India",
      whatsappPreviewSender: "AUBE • Ananya AI",
    },

    /* ── Demo Booking Email Delivery (No Gmail Passwords in Frontend) ──
     * Recommended: "web3forms" (free, reliable, works on static sites).
     * Setup steps (takes 30 seconds):
     *   1. Open https://web3forms.com
     *   2. Enter aubeai3336@gmail.com and click "Create Access Key"
     *   3. Copy the key from your inbox and paste it into web3FormsAccessKey below.
     *
     * Alternative providers supported without editing app.js:
     *   - "formsubmit": uses https://formsubmit.co/ajax/aubeai3336@gmail.com
     *                   (requires one-time inbox activation; note: formsubmit.co
     *                    returned Cloudflare Error 525 during testing on Dec 28, 2026)
     *   - "webhook":    posts JSON to integrations.n8nDemoWebhookUrl (n8n + Gmail)
     */
    emailDelivery: {
      provider: "web3forms", // "web3forms" | "formsubmit" | "webhook"
      destinationEmail: "aubeai3336@gmail.com",
      web3FormsEndpoint: "https://api.web3forms.com/submit",
      web3FormsAccessKey: "87c8f58d-3489-482c-803d-1024e72783c9",
      formSubmitEndpoint: "https://formsubmit.co/ajax/aubeai3336@gmail.com",
    },

    /* ── Theme Colours (synced to CSS variables on load) ──────────── */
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

    /* ── Pilot Pricing ────────────────────────────────────────────── */
    pricing: {
      badge: "Pilot Pricing",
      currency: "₹",
      setupFee: 2999,
      monthlyFee: 1999,
      includedMinutes: 100,
      overageNote: "Additional minutes can be added during your pilot review.",
      features: [
        "Ananya AI voice assistant in Telugu-English",
        "Automatic enquiry capture (name, phone, enquiry)",
        "Instant WhatsApp owner summary after every call",
        "Smart callback reminders & status tracking",
        "Owner dashboard with call transcript summaries",
        "Monthly enquiry & follow-up report",
      ],
    },

    /* ── Authentication Config (Live-Ready — No Hardcoded Passwords) ─
     * All demo/team passwords have been removed for public web hosting.
     * Connect Firebase Authentication (or Supabase Auth) before enabling
     * private school logins and live customer data.
     */
    demoLogin: {
      enabled: false,
      requireAuthForDashboard: false,
      ownerName: "Owner Preview",
      role: "Sample Demo Preview",
      notice:
        "Sample dashboard preview is publicly accessible with no credentials stored. Connect Firebase Authentication before handling live customer data.",
    },

    /* ── Future Live Integration Hooks ────────────────────────────── */
    integrations: {
      // Switch to "webhook" or "sheets" once your n8n / Google Sheets endpoint is live
      mode: "sample", // "sample" | "sheets" | "webhook"
      googleSheetsApiUrl: "",
      n8nEnquiriesWebhookUrl: "",
      n8nStatusUpdateWebhookUrl: "",
      n8nDemoBookingWebhookUrl: "",
      firebaseConfig: {
        // Paste your Firebase web app config when connecting Firebase Auth
        apiKey: "",
        authDomain: "",
        projectId: "",
        appId: "",
      },
    },

    /* ── Sample Call Recording (Replaceable Audio Path) ──────────── */
    sampleCall: {
      id: "CALL-1042",
      callerName: "Venkatesh Rao",
      phone: "+91 98480 41276",
      enquiry: "Intermediate MPC fees & hostel facility",
      dateLabel: "Today, 10:18 AM",
      duration: "01:42",
      durationSeconds: 102,
      language: "Telugu-English",
      audioPath: "/sample-call-audio.mp3",
      result: "Saved & WhatsApp summary sent",
      sentiment: "High Intent",
      summary:
        "Parent calling about Intermediate 1st year MPC admission for his son. Asked about tuition fees, AC/non-AC hostel options, and requested a fee breakdown callback today before 4:30 PM.",
      extracted: {
        caller: "Venkatesh Rao",
        student: "Karthik (Class 10 completing)",
        phone: "+91 98480 41276",
        enquiry: "Intermediate MPC fees & hostel facility",
        preferredCallback: "Today, before 4:30 PM",
        status: "New",
      },
      transcript: [
        {
          time: "00:00",
          seconds: 0,
          speaker: "Ananya",
          text: "Namaskaram! Sri Chaitanya Vision Academy. Nenu Ananya, AI assistant matladutunnanu. Mee peru cheppagalara, and ela help cheyyagalanu?",
        },
        {
          time: "00:09",
          seconds: 9,
          speaker: "Caller",
          text: "Hi, na peru Venkatesh Rao. Ma abbai Class 10 ayipotundi. Intermediate MPC fees and hostel details kavali.",
        },
        {
          time: "00:21",
          seconds: 21,
          speaker: "Ananya",
          text: "Sure Venkatesh garu, tappakunda note cheskuntanu. MPC fee structure tho paatu hostel facility kuda check chesi ma team callback chestaru. Mee best phone number ee number eh na?",
        },
        {
          time: "00:35",
          seconds: 35,
          speaker: "Caller",
          text: "Avunu, idhe number. 98480 41276. Evening 4:30 lopala call cheste baguntundi.",
        },
        {
          time: "00:46",
          seconds: 46,
          speaker: "Ananya",
          text: "Perfect. AC or non-AC hostel preference emaina unda, and JEE coaching kuda chustunnara?",
        },
        {
          time: "00:54",
          seconds: 54,
          speaker: "Caller",
          text: "Mainly Intermediate MPC + JEE foundation chustunnam. Hostel non-AC chalu.",
        },
        {
          time: "01:08",
          seconds: 68,
          speaker: "Ananya",
          text: "Got it, Venkatesh garu. Nenu mee enquiry save chesanu — Intermediate MPC with JEE, non-AC hostel. Ee details ippude ma owner ki WhatsApp lo pampistunnanu. Today 4:30 PM lopala callback vastundi.",
        },
        {
          time: "01:28",
          seconds: 88,
          speaker: "Caller",
          text: "Thank you, chala bagundi response. Call kosam wait chestanu.",
        },
        {
          time: "01:36",
          seconds: 96,
          speaker: "Ananya",
          text: "Thank you for calling Sri Chaitanya Vision Academy. Have a great day!",
        },
      ],
    },

    /* ── Realistic Sample Enquiries (Coaching & School Context) ──── */
    sampleData: [
      {
        id: "ENQ-2041",
        name: "Venkatesh Rao",
        phone: "+91 98480 41276",
        enquiry: "Intermediate MPC fees & hostel",
        category: "Fees & Hostel",
        status: "New",
        callbackTime: laterTodayISO(45, 16, 0),
        callbackDone: false,
        result: "Awaiting callback",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(0, 10, 18),
        callDuration: "01:42",
        notes:
          "Parent asked for Intermediate MPC + JEE foundation fee sheet and non-AC hostel details. Prefers callback before 4:30 PM today.",
        whatsappSent: true,
        studentClass: "Class 10 → Inter 1st Year",
      },
      {
        id: "ENQ-2040",
        name: "Padmavathi Reddy",
        phone: "+91 97012 88345",
        enquiry: "Class 10 admission enquiry",
        category: "Admission",
        status: "New",
        callbackTime: relativeISO(-1, 17, 30),
        callbackDone: false,
        result: "Overdue follow-up",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-1, 11, 5),
        callDuration: "01:18",
        notes:
          "Shifting from Vijayawada next academic year. Asked about CBSE vs State board seats in Class 10 and lab facilities.",
        whatsappSent: true,
        studentClass: "Class 9 → Class 10",
      },
      {
        id: "ENQ-2039",
        name: "Srinivasulu Nair",
        phone: "+91 99490 22719",
        enquiry: "NEET coaching enquiry",
        category: "NEET Coaching",
        status: "Called",
        callbackTime: laterTodayISO(95, 18, 0),
        callbackDone: false,
        result: "Interested — send brochure",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-1, 14, 42),
        callDuration: "02:04",
        notes:
          "Spoke briefly once; parent asked for evening 6 PM call with batch timings for long-term NEET repeators batch.",
        whatsappSent: true,
        studentClass: "Inter Completed",
      },
      {
        id: "ENQ-2038",
        name: "Kavitha Prasad",
        phone: "+91 98661 54028",
        enquiry: "Scholarship enquiry",
        category: "Scholarship",
        status: "Called",
        callbackTime: relativeISO(-1, 12, 15),
        callbackDone: false,
        result: "Pending test date confirmation",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-2, 10, 30),
        callDuration: "01:36",
        notes:
          "Student scored 9.7 GPA in Class 10 mock exam. Parent wants details on merit scholarship test eligibility.",
        whatsappSent: true,
        studentClass: "Class 10",
      },
      {
        id: "ENQ-2037",
        name: "Rajeshwar Gupta",
        phone: "+91 94401 77612",
        enquiry: "JEE coaching enquiry",
        category: "JEE Coaching",
        status: "Visit",
        callbackTime: relativeISO(1, 11, 0),
        callbackDone: false,
        result: "Campus visit scheduled",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-3, 9, 50),
        callDuration: "02:11",
        notes:
          "Father & student booked campus tour tomorrow at 11:00 AM to meet the Physics HOD and inspect study hours.",
        whatsappSent: true,
        studentClass: "Class 11 MPC",
      },
      {
        id: "ENQ-2036",
        name: "Sunitha Devi",
        phone: "+91 91774 30981",
        enquiry: "Transport facility enquiry",
        category: "Transport",
        status: "New",
        callbackTime: laterTodayISO(65, 15, 30),
        callbackDone: false,
        result: "Route check needed",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(0, 9, 12),
        callDuration: "01:09",
        notes:
          "Lives near Kukatpally Housing Board. Asked whether bus route #4 covers Phase 6 pickup and monthly bus fee.",
        whatsappSent: true,
        studentClass: "Class 8",
      },
      {
        id: "ENQ-2035",
        name: "Praveen Kumar",
        phone: "+91 98495 66210",
        enquiry: "Demo class request",
        category: "Demo Class",
        status: "Visit",
        callbackTime: relativeISO(2, 10, 0),
        callbackDone: true,
        result: "Demo class booked",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-4, 16, 20),
        callDuration: "01:27",
        notes:
          "Wants a weekend demo class for Maths & Physics foundation before confirming admission for term 1.",
        whatsappSent: true,
        studentClass: "Class 9 Foundation",
      },
      {
        id: "ENQ-2034",
        name: "Lakshmi Narayana",
        phone: "+91 90004 19822",
        enquiry: "Hostel facility enquiry",
        category: "Fees & Hostel",
        status: "Joined",
        callbackTime: relativeISO(-4, 11, 30),
        callbackDone: true,
        result: "Enrolled • Hostel seat confirmed",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-8, 12, 10),
        callDuration: "01:55",
        notes:
          "Completed campus visit, verified mess menu and warden timings, and paid term-1 registration fee.",
        whatsappSent: true,
        studentClass: "Inter 1st Year BiPC",
      },
      {
        id: "ENQ-2033",
        name: "Anjali Sharma",
        phone: "+91 98850 71409",
        enquiry: "NEET coaching enquiry",
        category: "NEET Coaching",
        status: "Joined",
        callbackTime: relativeISO(-5, 14, 0),
        callbackDone: true,
        result: "Enrolled • Weekend batch",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-10, 15, 5),
        callDuration: "01:48",
        notes:
          "Daughter joined the integrated NEET evening batch after attending Friday demo session.",
        whatsappSent: true,
        studentClass: "Class 11 BiPC",
      },
      {
        id: "ENQ-2032",
        name: "Ramesh Babu",
        phone: "+91 95502 44871",
        enquiry: "Intermediate MPC fees",
        category: "Fees & Hostel",
        status: "Called",
        callbackTime: relativeISO(1, 16, 30),
        callbackDone: false,
        result: "Comparing fee plans",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-2, 13, 45),
        callDuration: "01:31",
        notes:
          "Asked for installment schedule (quarterly vs semester). Follow up tomorrow afternoon once he checks with spouse.",
        whatsappSent: true,
        studentClass: "Class 10 → Inter 1st Year",
      },
      {
        id: "ENQ-2031",
        name: "Kiranmayi Goud",
        phone: "+91 96182 09543",
        enquiry: "Demo class request",
        category: "Demo Class",
        status: "New",
        callbackTime: relativeISO(2, 14, 0),
        callbackDone: false,
        result: "Awaiting callback",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(0, 8, 40),
        callDuration: "01:14",
        notes:
          "Interested in IIT foundation demo class for Class 8 student. Morning slot preferred on Saturday.",
        whatsappSent: true,
        studentClass: "Class 8",
      },
      {
        id: "ENQ-2030",
        name: "Mahesh Verma",
        phone: "+91 98482 31904",
        enquiry: "JEE coaching enquiry",
        category: "JEE Coaching",
        status: "Joined",
        callbackTime: relativeISO(-7, 10, 30),
        callbackDone: true,
        result: "Enrolled • Morning batch",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-12, 11, 20),
        callDuration: "02:22",
        notes:
          "Enrolled after scholarship discount of 15% applied through mock test rank. Uniform & books issued.",
        whatsappSent: true,
        studentClass: "Class 12 MPC",
      },
      {
        id: "ENQ-2029",
        name: "Deepika Chowdary",
        phone: "+91 97045 60128",
        enquiry: "Class 10 admission enquiry",
        category: "Admission",
        status: "Visit",
        callbackTime: laterTodayISO(120, 17, 15),
        callbackDone: false,
        result: "Visit confirmed for evening",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-3, 17, 5),
        callDuration: "01:39",
        notes:
          "Family visiting campus this evening at 5:15 PM. Wants to review board exam results & hostel rules.",
        whatsappSent: true,
        studentClass: "Class 10",
      },
      {
        id: "ENQ-2028",
        name: "Harish Chandra",
        phone: "+91 93910 82356",
        enquiry: "Scholarship enquiry",
        category: "Scholarship",
        status: "Called",
        callbackTime: relativeISO(-2, 16, 0),
        callbackDone: false,
        result: "Overdue follow-up",
        source: "Ananya AI Call",
        language: "Telugu-English",
        createdAt: relativeISO(-4, 10, 12),
        callDuration: "01:25",
        notes:
          "Asked for sibling concession & merit scholarship combination. Callback missed yesterday during counselling rush.",
        whatsappSent: true,
        studentClass: "Inter 1st Year MPC",
      },
    ],

    /* ── Sample Monthly Report (Clearly Marked Sample/Demo Data) ─── */
    sampleMonthlyReport: {
      periodLabel: "Current Demo Cycle (Sample Data)",
      callsAnswered: 68,
      missedCallsSaved: 24,
      callbacksCompleted: 41,
      avgResponseTime: "42 sec",
      whatsappSummariesSent: 68,
      weeklyActivity: [
        { label: "Wk 1", enquiries: 14, callbacks: 11 },
        { label: "Wk 2", enquiries: 18, callbacks: 15 },
        { label: "Wk 3", enquiries: 16, callbacks: 14 },
        { label: "Wk 4", enquiries: 20, callbacks: 17 },
      ],
    },
  };

  /* Apply colour overrides from config.js to CSS custom properties */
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
