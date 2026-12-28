/**
 * AUBE — Owner Authentication Helper (Demo Flow)
 * ------------------------------------------------------------------
 * IMPORTANT:
 * This module implements a client-side DEMO login purely for
 * presentation and local preview. Do NOT treat it as secure
 * production authentication.
 *
 * Future Firebase Authentication integration:
 *   1. Add Firebase config to AUBE_CONFIG.integrations.firebaseConfig
 *   2. Initialize Firebase Auth (`initializeApp`, `getAuth`)
 *   3. Replace loginWithDemo() with `signInWithEmailAndPassword()`
 *   4. Replace logout() with `signOut()`
 *   5. Protect dashboard routes with `onAuthStateChanged()`
 */

(function () {
  const SESSION_KEY = "aube_demo_auth_session_v1";

  function getDemoConfig() {
    return (
      window.AUBE_CONFIG?.demoLogin || {
        enabled: true,
        requireAuthForDashboard: true,
        email: "owner@aubeai.in",
        password: "aube-demo-2026",
        ownerName: "Raghavendra Rao",
        role: "Owner (Demo Session)",
      }
    );
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveSession(session, remember) {
    try {
      const serialized = JSON.stringify(session);
      sessionStorage.setItem(SESSION_KEY, serialized);
      if (remember) {
        localStorage.setItem(SESSION_KEY, serialized);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      /* ignore storage errors */
    }
  }

  function loginWithDemo(email, password, remember = true) {
    const cfg = getDemoConfig();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "");

    if (!cleanEmail || !cleanPass) {
      return {
        ok: false,
        error: "Please enter both your email address and password.",
      };
    }

    const expectedEmail = String(cfg.email || "").trim().toLowerCase();
    const expectedPass = String(cfg.password || "");

    if (cleanEmail === expectedEmail && cleanPass === expectedPass) {
      const session = {
        email: cfg.email,
        ownerName: cfg.ownerName || window.AUBE_CONFIG?.ownerName || "Owner",
        role: cfg.role || "Owner (Demo)",
        mode: "demo",
        signedInAt: new Date().toISOString(),
      };
      saveSession(session, remember);
      return { ok: true, session };
    }

    return {
      ok: false,
      error:
        "Those details don't match the demo owner account. Check the email and password, or use the Demo Login option below.",
    };
  }

  function logout() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }

  /**
   * Call on dashboard.html initialization.
   * Redirects to login.html when requireAuthForDashboard is true and no session exists.
   */
  function requireAuth() {
    const cfg = getDemoConfig();
    if (!cfg.requireAuthForDashboard) {
      return (
        getSession() || {
          email: cfg.email,
          ownerName: cfg.ownerName || window.AUBE_CONFIG?.ownerName || "Owner",
          role: "Guest Preview",
          mode: "bypass",
        }
      );
    }
    const session = getSession();
    if (!session) {
      window.location.replace("login.html?redirect=dashboard");
      return null;
    }
    return session;
  }

  /**
   * Placeholder stub for future Firebase Authentication setup.
   */
  function initFirebaseAuthPlaceholder() {
    const fb = window.AUBE_CONFIG?.integrations?.firebaseConfig;
    if (!fb || !fb.apiKey) {
      return { connected: false, mode: "demo" };
    }
    return { connected: false, mode: "firebase-pending-sdk" };
  }

  window.AubeAuth = {
    getSession,
    loginWithDemo,
    logout,
    requireAuth,
    getDemoConfig,
    initFirebaseAuthPlaceholder,
  };
})();
