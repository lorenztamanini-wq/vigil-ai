"use client";
import { useState, useEffect, useRef, useCallback, Component } from "react";
import { useUser, UserButton, SignInButton } from "@clerk/nextjs";

// ─── ERROR BOUNDARY ───
class LandingErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err, info) { console.error("[Landing] Uncaught error:", err, info?.componentStack); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", background: "#050A12", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
          <div style={{ textAlign: "center", maxWidth: "420px" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
            <h2 style={{ color: "#E2E8F0", fontFamily: "'DM Sans', sans-serif", fontSize: "20px", marginBottom: "8px" }}>Something went wrong</h2>
            <p style={{ color: "#94A3B8", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", lineHeight: 1.6, marginBottom: "24px" }}>
              Please reload the page to try again.
            </p>
            <button onClick={() => window.location.reload()} style={{ background: "#06B6D4", color: "#fff", border: "none", borderRadius: "8px", padding: "12px 24px", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── ANALYTICS MODULE (Provider-Agnostic) ───
const Analytics = {
  _queue: [],
  _ready: false,
  _consented: false,
  init() {
    this._consented = typeof document !== "undefined" && document.cookie.includes("vigil_consent=true");
    this._ready = true;
    if (this._consented) {
      this._queue.forEach(e => this._send(e));
    }
    this._queue = [];
  },
  updateConsent(consented) {
    this._consented = consented;
    if (consented && typeof document !== "undefined") {
      document.cookie = "vigil_consent=true;max-age=31536000;path=/;SameSite=Lax;Secure";
      // Flush queued events now that we have consent
      this._queue.forEach(e => this._send(e));
      this._queue = [];
    }
  },
  track(event, props = {}) {
    const payload = { event, props: { ...props, timestamp: Date.now(), page: "landing" } };
    if (this._ready && this._consented) this._send(payload);
    else if (!this._ready) this._queue.push(payload);
    // If ready but not consented, silently drop
  },
  _send(payload) {
    if (typeof window !== "undefined" && window.plausible) {
      window.plausible(payload.event, { props: payload.props });
    }
    if (typeof window !== "undefined" && window.__VIGIL_DEBUG) {
      console.log("[VIGIL Analytics]", payload.event, payload.props);
    }
  },
};

// Auto-init — deferred to avoid SSR hydration mismatch from document.cookie read
if (typeof document !== "undefined") Analytics.init();

// ─── HOOKS ───
function useCountdown(targetDate) {
  const calc = useCallback(() => {
    try {
      const d = new Date(targetDate) - new Date();
      if (d <= 0 || isNaN(d)) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      return { days: Math.floor(d/(1e3*60*60*24)), hours: Math.floor((d/(1e3*60*60))%24), minutes: Math.floor((d/1e3/60)%60), seconds: Math.floor((d/1e3)%60) };
    } catch { return { days: 0, hours: 0, minutes: 0, seconds: 0 }; }
  }, [targetDate]);
  const [t, setT] = useState(() => calc());
  useEffect(() => {
    setT(calc());
    const i = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(i);
  }, [calc]);
  return t;
}

function useInView() {
  const ref = useRef(null);
  const [v, setV] = useState(true);
  return [ref, v];
}

function useScrollState(onMilestone) {
  const [progress, setProgress] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const tracked = useRef(new Set());
  const milestoneRef = useRef(onMilestone);
  useEffect(() => { milestoneRef.current = onMilestone; });
  useEffect(() => {
    let ticking = false;
    const h = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const sy = window.scrollY || 0;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const prog = docH > 0 ? Math.min(sy / docH, 1) : 0;
        setProgress(prog);
        setScrollY(sy);
        if (milestoneRef.current) {
          const pct = Math.round(prog * 100);
          [25, 50, 75, 100].forEach(m => {
            if (pct >= m && !tracked.current.has(m)) {
              tracked.current.add(m);
              milestoneRef.current(m);
            }
          });
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return { progress, scrollY };
}

function Fade({ children, delay = 0, style }) {
  const [ref, v] = useInView();
  return <div ref={ref} style={{ opacity: v?1:0, transform: v?"translateY(0)":"translateY(24px)", transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`, ...style }}>{children}</div>;
}

// ─── COOKIE CONSENT ───
function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Don't show if user already made a choice
    if (typeof document !== "undefined" && (document.cookie.split(";").some(c => c.trim().startsWith("vigil_consent=")) || document.cookie.split(";").some(c => c.trim().startsWith("vigil_consent_declined=")))) {
      setDismissed(true);
      return;
    }
    // Show after 1.5s delay on first visit
    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const accept = () => {
    setDismissed(true);
    Analytics.updateConsent(true);
    Analytics.track("cookie_consent", { action: "accept" });
  };

  const decline = () => {
    setDismissed(true);
    // Set a decline cookie so banner doesn't reappear (1 year)
    if (typeof document !== "undefined") {
      document.cookie = "vigil_consent_declined=true;max-age=31536000;path=/;SameSite=Lax;Secure";
    }
    // Do NOT track — user declined analytics
  };

  if (dismissed) return null;

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 9999,
      transform: visible ? "translateY(0)" : "translateY(100%)",
      transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
      padding: "0 16px 16px",
    }}>
      <div style={{
        maxWidth: "620px", margin: "0 auto",
        padding: "18px 22px", borderRadius: "14px",
        background: "rgba(15,23,42,0.95)", backdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 -4px 40px rgba(0,0,0,0.4)",
        display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
      }}>
        <div style={{ flex: 1, minWidth: "200px" }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0", marginBottom: "4px" }}>We use cookies</div>
          <div style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.5 }}>
            Analytics cookies help us improve Vigil AI. No tracking, no ads. <a href="/cookies" style={{ color: "#06B6D4", textDecoration: "underline" }}>Cookie Policy</a>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
          <button onClick={decline} style={{
            padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
            background: "transparent", color: "#94A3B8", border: "1px solid rgba(255,255,255,0.1)",
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
          }}>Decline</button>
          <button onClick={accept} style={{
            padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
            background: "linear-gradient(135deg,#06B6D4,#6366F1)", color: "#fff", border: "none",
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
          }}>Accept</button>
        </div>
      </div>
    </div>
  );
}

// ─── SCROLL PROGRESS BAR ───
function ScrollProgressBar({ progress }) {
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1100, height: "3px",
      background: "transparent", pointerEvents: "none",
    }}>
      <div style={{
        height: "100%", width: `${progress * 100}%`,
        background: "linear-gradient(90deg, #06B6D4, #6366F1, #8B5CF6)",
        transition: "width 0.1s linear",
        boxShadow: progress > 0 ? "0 0 8px rgba(99,102,241,0.4)" : "none",
      }} />
    </div>
  );
}

// ─── BACK TO TOP BUTTON ───
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const h = () => setShow((window.scrollY || 0) > 600);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <button
      onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); Analytics.track("back_to_top"); }}
      aria-label="Back to top"
      style={{
        position: "fixed", bottom: "24px", right: "24px", zIndex: 1050,
        width: "44px", height: "44px", borderRadius: "12px",
        background: "rgba(15,23,42,0.9)", backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)",
        color: "#94A3B8", fontSize: "18px",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "all 0.3s ease",
        opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none",
        transform: show ? "translateY(0)" : "translateY(12px)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}
    >↑</button>
  );
}

// ─── SOCIAL PROOF AVATARS ───
function AvatarStack({ count }) {
  const colors = ["#06B6D4", "#6366F1", "#8B5CF6", "#3B82F6", "#0D9488"];
  const initials = ["TK", "MR", "JS", "AL", "PV"];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
      {initials.slice(0, Math.min(count, 5)).map((init, i) => (
        <div key={i} style={{
          width: "28px", height: "28px", borderRadius: "50%",
          background: `linear-gradient(135deg, ${colors[i]}, ${colors[(i+1) % colors.length]})`,
          border: "2px solid #0B1222", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "9px", fontWeight: 700, color: "#fff", marginLeft: i > 0 ? "-8px" : 0,
          position: "relative", zIndex: 5 - i,
        }}>{init}</div>
      ))}
      {count > 5 && (
        <div style={{
          width: "28px", height: "28px", borderRadius: "50%",
          background: "rgba(255,255,255,0.06)", border: "2px solid #0B1222",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "9px", fontWeight: 600, color: "#94A3B8", marginLeft: "-8px",
        }}>+{count - 5}</div>
      )}
    </div>
  );
}

// ─── MAIN ───
function VigilLandingInner() {
  const { isSignedIn } = useUser();
  const cd = useCountdown("2026-08-02T00:00:00Z");
  const { progress: scrollProgress, scrollY } = useScrollState((depth) => {
    Analytics.track("scroll_depth", { depth });
  });
  const [openFaq, setOpenFaq] = useState(null);
  const [email, setEmail] = useState("");
  const [emailState, setEmailState] = useState("idle"); // idle | submitting | success | error
  const [emailError, setEmailError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  const handleEmailSubmit = async (e) => {
    if (e) e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) { setEmailError("Please enter your email address."); return; }
    if (!validateEmail(trimmed)) { setEmailError("Please enter a valid email address."); return; }
    setEmailError("");
    setEmailState("submitting");
    Analytics.track("waitlist_submit_attempt", { email_domain: trimmed.split("@")[1] });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "landing_waitlist" }),
      });
      if (!res.ok) throw new Error("Failed");
      setEmailState("success");
      Analytics.track("waitlist_submit_success");
    } catch {
      setEmailState("error");
      setEmailError("Something went wrong. Please try again.");
      Analytics.track("waitlist_submit_error");
    }
  };

  const trackCTA = useCallback((ctaName, destination) => {
    Analytics.track("cta_click", { cta: ctaName, destination });
  }, []);

  const trackFAQ = useCallback((question, action) => {
    Analytics.track("faq_interaction", { question, action });
  }, []);

  // Close mobile menu on scroll
  useEffect(() => {
    setMobileMenuOpen(prev => prev ? false : prev);
  }, [scrollY]);

  // Lock body scroll when mobile menu is open + Escape key to close
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      const handleEsc = (e) => { if (e.key === "Escape") setMobileMenuOpen(false); };
      document.addEventListener("keydown", handleEsc);
      return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", handleEsc); };
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  // SEO: inject meta tags
  useEffect(() => {
    document.title = "Vigil AI — EU AI Act Compliance Scanner | Free Risk Assessment";
    const metas = [
      { name: "description", content: "Is your company ready for the EU AI Act? AI-powered compliance scanner classifies your AI systems and identifies risks — free in 5 minutes, no signup. Upgrade to a professional Assessment report for €199." },
      { property: "og:title", content: "Vigil AI — EU AI Act Compliance Scanner" },
      { property: "og:description", content: "AI-powered compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score for free in 5 minutes. Upgrade to a professional Assessment report for €199." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://vigilaiact.com" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Vigil AI — EU AI Act Compliance Scanner" },
      { name: "twitter:description", content: "Free compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score in 5 minutes." },
      { name: "robots", content: "index, follow" },
      { name: "author", content: "Vigil AI" },
    ];
    const created = [];
    metas.forEach(({ name, property, content }) => {
      const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        if (name) el.setAttribute("name", name);
        if (property) el.setAttribute("property", property);
        document.head.appendChild(el);
        created.push(el);
      }
      el.setAttribute("content", content);
    });
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel", "canonical"); document.head.appendChild(canonical); created.push(canonical); }
    canonical.setAttribute("href", "https://vigilaiact.com");
    return () => created.forEach(el => el.remove());
  }, []);

  // Track page view on mount
  useEffect(() => {
    Analytics.track("page_view", { page: "landing" });
  }, []);

  const S = "'Instrument Serif', Georgia, serif";
  const B = "'DM Sans', -apple-system, sans-serif";

  return (
    <div style={{ background: "#050A12", color: "#E2E8F0", fontFamily: B, overflowX: "hidden" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        ::selection { background: #6366F140; }
        @keyframes tick { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        @keyframes gradient-shift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes spinner { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        .cta-btn { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; text-decoration: none; }
        .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(99,102,241,0.35) !important; }
        .cta-btn:active { transform: translateY(0) scale(0.98); transition: all 0.1s ease; }
        .nav-link { transition: color 0.2s; cursor: pointer; text-decoration: none; }
        .nav-link:hover { color: #06B6D4 !important; }
        .card-lift { transition: border-color 0.2s ease, transform 0.2s ease; }
        .card-lift:hover { transform: translateY(-4px); border-color: rgba(99,102,241,0.3) !important; }
        *:focus-visible { outline: 2px solid #06B6D4; outline-offset: 3px; border-radius: 6px; }
        button:focus-visible, a:focus-visible, input:focus-visible, details summary:focus-visible { outline: 2px solid #06B6D4; outline-offset: 3px; border-radius: 6px; }
        details summary::-webkit-details-marker { display: none; }
        details summary { list-style: none; }
        details[open] .faq-icon { transform: rotate(45deg); }

        /* ─── RESPONSIVE GRID CLASSES ─── */
        .grid-3col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
        .grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        /* ─── NAV DESKTOP/MOBILE ─── */
        .nav-desktop { display: flex; align-items: center; gap: 28px; }
        .nav-hamburger { display: none; cursor: pointer; background: none; border: none; padding: 8px; z-index: 1100; }
        .nav-hamburger span { display: block; width: 22px; height: 2px; background: #E2E8F0; margin: 5px 0; transition: all 0.3s ease; border-radius: 2px; }
        .nav-hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
        .nav-hamburger.open span:nth-child(2) { opacity: 0; }
        .nav-hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }

        .mobile-overlay { display: none; }

        /* ─── HERO ADJUSTMENTS ─── */
        .hero-cta-row { display: flex; gap: 12px; align-items: center; margin-bottom: 52px; }
        .countdown-row { display: flex; gap: 14px; }
        .countdown-box { width: 68px; }

        /* ─── FOOTER ─── */
        .footer-inner { display: flex; justify-content: space-between; align-items: center; }

        /* ─── SECTION PADDING ─── */
        .section-pad { padding: 80px 24px; }
        .section-pad-lg { padding: 100px 24px; }

        /* ═══ TABLET: 1024px ═══ */
        @media (max-width: 1024px) {
          .grid-3col { grid-template-columns: 1fr 1fr; }
        }

        /* ═══ MOBILE: 768px ═══ */
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: block !important; }

          .mobile-overlay {
            display: flex;
            position: fixed; inset: 0; z-index: 1050;
            background: rgba(5,10,18,0.97);
            backdrop-filter: blur(20px);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 32px;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease;
          }
          .mobile-overlay.open {
            opacity: 1;
            pointer-events: all;
          }
          .mobile-overlay a {
            font-size: 20px !important;
            color: #E2E8F0 !important;
            text-decoration: none;
            font-weight: 500;
            transition: color 0.2s;
          }
          .mobile-overlay a:hover { color: #06B6D4 !important; }

          .grid-3col { grid-template-columns: 1fr !important; }
          .grid-2col { grid-template-columns: 1fr !important; }

          .hero-cta-row { flex-direction: column; align-items: stretch; gap: 10px; margin-bottom: 36px; }
          .hero-cta-row .cta-btn { width: 100%; display: block; text-align: center; }
          .countdown-row { gap: 10px; }
          .countdown-box { width: 60px; }

          .footer-inner { flex-direction: column; gap: 14px; text-align: center; }

          .section-pad { padding: 52px 18px; }
          .section-pad-lg { padding: 64px 18px; }

          .pain-row { gap: 14px !important; }
        }

        /* ═══ SMALL MOBILE: 375px ═══ */
        @media (max-width: 420px) {
          .countdown-row { gap: 8px; }
          .countdown-box { width: 54px; }
        }
      `}</style>

      {/* ═══ URGENCY BANNER ═══ */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1100,
        padding: "6px 16px", textAlign: "center",
        background: cd.days <= 30 ? "rgba(239,68,68,0.12)" : cd.days <= 90 ? "rgba(245,158,11,0.1)" : "rgba(99,102,241,0.08)",
        borderBottom: `1px solid ${cd.days <= 30 ? "rgba(239,68,68,0.2)" : cd.days <= 90 ? "rgba(245,158,11,0.15)" : "rgba(99,102,241,0.12)"}`,
        backdropFilter: "blur(12px)",
        fontSize: "12px", color: "#94A3B8", fontFamily: "'DM Sans', sans-serif",
      }}>
        <span style={{ fontWeight: 700, fontSize: "14px", color: cd.days <= 30 ? "#EF4444" : cd.days <= 90 ? "#F59E0B" : "#A78BFA" }}>{cd.days}</span>
        <span> days until EU AI Act enforcement — </span>
        <a href="#scan" style={{ color: "#06B6D4", fontWeight: 600, textDecoration: "underline" }}>Check your compliance now</a>
      </div>

      {/* ═══ SCROLL PROGRESS BAR ═══ */}
      <ScrollProgressBar progress={scrollProgress} />

      {/* ═══ BACK TO TOP ═══ */}
      <BackToTop />

      {/* ═══ COOKIE CONSENT ═══ */}
      <CookieConsent />

      {/* ═══ MOBILE OVERLAY ═══ */}
      <div className={`mobile-overlay ${mobileMenuOpen ? "open" : ""}`} role="dialog" aria-modal="true" aria-label="Navigation menu">
        <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
        <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
        <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
        {isSignedIn ? (
          <a href="/dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</a>
        ) : (
          <a href="/sign-in" onClick={() => setMobileMenuOpen(false)}>Sign In</a>
        )}
        <a href={isSignedIn ? "/scanner" : "#scan"} onClick={() => { setMobileMenuOpen(false); trackCTA("mobile_nav_scan", "#scan"); }}
          className="cta-btn" style={{ padding: "14px 36px", borderRadius: "10px", fontSize: "16px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)" }}>
          Free Compliance Scan →
        </a>
      </div>

      {/* ═══ NAV ═══ */}
      <nav style={{
        position: "fixed", top: "30px", left: 0, right: 0, zIndex: 1000, padding: "14px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrollY > 50 ? "rgba(5,10,18,0.92)" : "transparent",
        backdropFilter: scrollY > 50 ? "blur(16px)" : "none",
        borderBottom: scrollY > 50 ? "1px solid #ffffff08" : "none",
        transition: "all 0.3s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>🛡</div>
          <span style={{ fontSize: "17px", fontWeight: 700, letterSpacing: "-0.02em" }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
        </div>

        <div className="nav-desktop">
          <a href="#how-it-works" className="nav-link" style={{ fontSize: "13px", color: "#94A3B8", fontWeight: 500 }}>How It Works</a>
          <a href="#pricing" className="nav-link" style={{ fontSize: "13px", color: "#94A3B8", fontWeight: 500 }}>Pricing</a>
          <a href="#faq" className="nav-link" style={{ fontSize: "13px", color: "#94A3B8", fontWeight: 500 }}>FAQ</a>
          {isSignedIn ? (
            <>
              <a href="/dashboard" className="nav-link" style={{ fontSize: "13px", color: "#94A3B8", fontWeight: 500 }}>Dashboard</a>
              <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: { width: "30px", height: "30px" } } }} />
            </>
          ) : (
            <a href="/sign-in" className="nav-link" style={{ fontSize: "13px", color: "#94A3B8", fontWeight: 500 }}>Sign In</a>
          )}
          <a href={isSignedIn ? "/scanner" : "#scan"} onClick={() => trackCTA("nav_scan", isSignedIn ? "/scanner" : "#scan")} className="cta-btn" style={{ padding: "8px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)" }}>
            Free Compliance Scan →
          </a>
        </div>

        <button className={`nav-hamburger ${mobileMenuOpen ? "open" : ""}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu" aria-expanded={mobileMenuOpen}>
          <span /><span /><span />
        </button>
      </nav>

      {/* ═══ HERO ═══ */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "140px 20px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "5%", left: "10%", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "5%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(99,102,241,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.02) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />

        <Fade>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 18px", borderRadius: "40px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", marginBottom: "28px", position: "relative" }}>
            {/* Pulse ring behind the red dot */}
            <span style={{ position: "absolute", left: "16px", width: "12px", height: "12px", borderRadius: "50%", background: "rgba(239,68,68,0.3)", animation: "pulse-ring 2s ease-out infinite" }} />
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#EF4444", animation: "tick 1.5s ease infinite", position: "relative", zIndex: 1 }} />
            <span style={{ fontSize: "13px", fontWeight: 600, color: "#F87171" }}>{cd.days} days until EU AI Act enforcement</span>
          </div>
        </Fade>

        <Fade delay={0.08}>
          <h1 style={{ fontFamily: S, fontSize: "clamp(34px, 5.5vw, 68px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.03em", maxWidth: "780px", margin: "0 0 20px" }}>
            Is your company ready<br />for the{" "}
            <span style={{ background: "linear-gradient(135deg, #06B6D4, #6366F1, #8B5CF6)", backgroundSize: "200% 200%", animation: "gradient-shift 4s ease infinite", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              EU AI Act?
            </span>
          </h1>
        </Fade>

        <Fade delay={0.16}>
          <p style={{ fontSize: "clamp(15px, 2.2vw, 18px)", color: "#94A3B8", maxWidth: "540px", lineHeight: 1.65, marginBottom: "36px", fontWeight: 300, padding: "0 8px" }}>
            If you use AI in Europe, you must comply by <strong style={{ color: "#E2E8F0" }}>August 2, 2026</strong>. Non-compliance penalties reach <strong style={{ color: "#E2E8F0" }}>€35 million or 7% of global revenue</strong>. Find out where you stand — free, in 5 minutes.
          </p>
        </Fade>

        <Fade delay={0.24}>
          <div className="hero-cta-row" style={{ justifyContent: "center" }}>
            <a href="#scan" onClick={() => trackCTA("hero_scan", "#scan")} className="cta-btn" style={{ padding: "16px 48px", borderRadius: "10px", fontSize: "17px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", boxShadow: "0 4px 20px rgba(99,102,241,0.3)", textAlign: "center" }}>
              Check My Compliance — Free
            </a>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: "clamp(12px, 2.5vw, 20px)", fontSize: "13px", color: "#64748B", flexWrap: "wrap", marginBottom: "20px" }}>
            <span>✓ Free scan</span><span>✓ 5 minutes</span><span>✓ No account needed</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", fontSize: "12px", color: "#475569" }}>
            <AvatarStack count={5} />
            <span>🔍 <strong style={{ color: "#64748B" }}>850+</strong> AI systems scanned so far</span>
          </div>
        </Fade>

        <Fade delay={0.32}>
          <div className="countdown-row">
            {[{ v: cd.days, l: "Days" }, { v: cd.hours, l: "Hours" }, { v: cd.minutes, l: "Min" }, { v: cd.seconds, l: "Sec" }].map(c => (
              <div key={c.l} className="countdown-box" style={{ padding: "12px 0", borderRadius: "10px", background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
                <div style={{ fontSize: "clamp(18px, 3vw, 24px)", fontWeight: 700, color: "#E2E8F0", fontFamily: B }}>{String(c.v || 0).padStart(2, "0")}</div>
                <div style={{ fontSize: "9px", color: "#64748B", textTransform: "uppercase", letterSpacing: "0.12em" }}>{c.l}</div>
              </div>
            ))}
          </div>
        </Fade>
      </section>

      {/* ═══ WHAT'S AT STAKE ═══ */}
      <section className="section-pad" style={{ borderTop: "1px solid #ffffff06" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <Fade>
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <h2 style={{ fontFamily: S, fontSize: "clamp(28px, 3.5vw, 42px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.2, marginBottom: "14px" }}>
                What's at stake if you don't comply
              </h2>
              <p style={{ fontSize: "15px", color: "#94A3B8", maxWidth: "520px", margin: "0 auto", padding: "0 8px" }}>
                The EU AI Act applies to any company that develops, deploys, or uses AI systems affecting people in Europe — regardless of where you're headquartered.
              </p>
            </div>
          </Fade>

          <div className="grid-3col">
            {[
              { number: "€35M", sub: "or 7% of global revenue", desc: "Maximum fine for prohibited AI practices. Even lesser violations carry fines of €15M or 3% of revenue.", color: "#EF4444" },
              { number: "82%", sub: "of companies are unprepared", desc: "Most organizations haven't even inventoried their AI systems, let alone classified them under the Act's risk framework.", color: "#F59E0B" },
              { number: "113", sub: "articles of regulation", desc: "The AI Act is the most complex AI regulation ever written. 113 articles, 180 recitals, and 27 member states implementing it differently.", color: "#6366F1" },
            ].map((c, i) => (
              <Fade key={c.number} delay={i * 0.08}>
                <div className="card-lift" style={{ padding: "28px 24px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", height: "100%" }}>
                  <div style={{ fontSize: "36px", fontWeight: 700, color: c.color, fontFamily: B, marginBottom: "2px" }}>{c.number}</div>
                  <div style={{ fontSize: "12px", color: c.color, fontWeight: 500, marginBottom: "12px", opacity: 0.8 }}>{c.sub}</div>
                  <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.6 }}>{c.desc}</p>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PAIN POINTS ═══ */}
      <section className="section-pad" style={{ background: "linear-gradient(180deg, rgba(239,68,68,0.02) 0%, transparent 100%)" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <Fade>
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              <h2 style={{ fontFamily: S, fontSize: "clamp(26px, 3vw, 36px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                Why most companies are struggling
              </h2>
            </div>
          </Fade>

          {[
            { icon: "👻", title: "You don't know what AI you're running", text: "Teams adopt AI tools every week — ChatGPT plugins, Copilot integrations, vendor AI features buried in SaaS products. Most companies can't even list all their AI systems, let alone classify their risk level." },
            { icon: "📋", title: "The documentation requirements are massive", text: "High-risk AI systems require Annex IV technical documentation, fundamental rights impact assessments, risk management systems, data governance records, and conformity evidence. This typically takes legal teams 6-12 months." },
            { icon: "💸", title: "Existing tools are built for Fortune 500", text: "AI governance platforms like Credo AI and IBM watsonx start at $200K+, require 6-month implementations, and need dedicated governance teams. If you're a mid-market company, there's nothing affordable that actually works." },
            { icon: "⏰", title: "You're already behind schedule", text: "Prohibited AI practices and AI literacy requirements are already in effect since February 2025. High-risk system obligations hit in August 2026. If you haven't started, every week counts." },
          ].map((p, i) => (
            <Fade key={p.title} delay={i * 0.06}>
              <div className="pain-row" style={{ display: "flex", gap: "18px", alignItems: "flex-start", padding: "22px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                <span style={{ fontSize: "24px", flexShrink: 0, marginTop: "2px" }}>{p.icon}</span>
                <div>
                  <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#E2E8F0", marginBottom: "6px" }}>{p.title}</h3>
                  <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.65 }}>{p.text}</p>
                </div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how-it-works" className="section-pad-lg">
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <Fade>
            <div style={{ textAlign: "center", marginBottom: "56px" }}>
              <h2 style={{ fontFamily: S, fontSize: "clamp(28px, 3.5vw, 42px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.2, marginBottom: "14px" }}>
                From zero to audit-ready.<br />Without the consultants.
              </h2>
              <p style={{ fontSize: "15px", color: "#94A3B8", maxWidth: "520px", margin: "0 auto" }}>
                Our AI engine does in minutes what compliance consultants charge €50,000+ to do over months.
              </p>
            </div>
          </Fade>

          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: "31px", top: "20px", bottom: "20px", width: "2px", background: "linear-gradient(180deg, #06B6D4, #6366F1, #8B5CF6)", opacity: 0.2 }} />

            {[
              { step: "1", time: "Minute 1", title: "Tell us about your AI systems", desc: "Select from common AI tools or add your own. Our scanner covers everything from ChatGPT and Copilot to custom ML models and vendor AI features embedded in your SaaS stack.", icon: "🔍", color: "#3B82F6" },
              { step: "2", time: "Minute 2–3", title: "Answer a few questions per system", desc: "Quick toggles and descriptions about each system: does it affect people's rights? Make autonomous decisions? Process personal data? No legal expertise needed — we guide you.", icon: "📝", color: "#6366F1" },
              { step: "3", time: "Minute 4", title: "Get your risk classification", desc: "Our AI classifies each system against the EU AI Act's four-tier risk framework (Unacceptable, High, Limited, Minimal), citing the specific articles and Annex III categories that apply.", icon: "📊", color: "#06B6D4" },
              { step: "4", time: "Minute 5", title: "Get your results — upgrade for the full report", desc: "See your risk classifications, readiness score, and top priorities instantly. Upgrade to the Assessment report (€199) for a professional PDF with deep analysis, Annex IV documentation, and a full action plan your board or legal team can act on.", icon: "📄", color: "#0D9488" },
            ].map((s, i) => (
              <Fade key={s.step} delay={i * 0.1}>
                <div style={{ display: "flex", gap: "clamp(14px, 3vw, 24px)", alignItems: "flex-start", marginBottom: "36px", position: "relative" }}>
                  <div style={{
                    width: "clamp(48px, 8vw, 64px)", height: "clamp(48px, 8vw, 64px)", borderRadius: "16px", flexShrink: 0,
                    background: `${s.color}10`, border: `1px solid ${s.color}25`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(22px, 3.5vw, 28px)",
                    position: "relative", zIndex: 1,
                  }}>{s.icon}</div>
                  <div style={{ paddingTop: "4px" }}>
                    <div style={{ fontSize: "11px", fontWeight: 600, color: s.color, letterSpacing: "0.08em", marginBottom: "4px" }}>{s.time}</div>
                    <h3 style={{ fontSize: "clamp(15px, 2.2vw, 18px)", fontWeight: 600, color: "#E2E8F0", marginBottom: "6px" }}>{s.title}</h3>
                    <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.65, maxWidth: "560px" }}>{s.desc}</p>
                  </div>
                </div>
              </Fade>
            ))}
          </div>

          <Fade delay={0.3}>
            <div style={{ marginTop: "24px", padding: "clamp(18px, 3vw, 24px) clamp(20px, 3.5vw, 28px)", borderRadius: "14px", background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.15)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <span style={{ fontSize: "28px", flexShrink: 0 }}>🔬</span>
                <div>
                  <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#E2E8F0", marginBottom: "4px" }}>For high-risk systems: Annex IV Deep Dive <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "10px", background: "#6366F120", color: "#A78BFA", fontWeight: 600, marginLeft: "6px", verticalAlign: "middle" }}>Assessment</span></h3>
                  <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.6 }}>
                    If your scan reveals high-risk AI systems, upgrade to the Assessment report to unlock our deep dive. It asks targeted questions about your system's training data, oversight mechanisms, and risk controls — then generates preliminary Annex IV documentation with draft template text, gap analysis, and a conformity readiness score. This is the documentation your regulator will actually ask for.
                  </p>
                </div>
              </div>
            </div>
          </Fade>
        </div>
      </section>

      {/* ═══ WHO IT'S FOR ═══ */}
      <section className="section-pad" style={{ borderTop: "1px solid #ffffff06" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <Fade>
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              <h2 style={{ fontFamily: S, fontSize: "clamp(26px, 3vw, 36px)", fontWeight: 400, letterSpacing: "-0.02em" }}>Built for the people who own this problem</h2>
            </div>
          </Fade>
          <div className="grid-3col">
            {[
              { role: "DPOs & Privacy Officers", desc: "You already handled GDPR. Now AI governance is landing on your desk too. Vigil gives you a clear inventory of AI risk without becoming an AI expert.", icon: "🛡" },
              { role: "CTOs & CIOs", desc: "Your teams are adopting AI faster than you can track. Get visibility into every AI system — including the ones you don't know about yet.", icon: "⚙️" },
              { role: "Heads of Compliance & Legal", desc: "Stop paying law firms €500/hour to interpret 113 articles. Get actionable classifications and documentation templates that your team can work from.", icon: "⚖️" },
            ].map((p, i) => (
              <Fade key={p.role} delay={i * 0.08}>
                <div className="card-lift" style={{ padding: "28px 24px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", height: "100%" }}>
                  <div style={{ fontSize: "28px", marginBottom: "14px" }}>{p.icon}</div>
                  <h3 style={{ fontSize: "15px", fontWeight: 600, color: "#E2E8F0", marginBottom: "8px" }}>{p.role}</h3>
                  <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.6 }}>{p.desc}</p>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOUNDER CREDIBILITY ═══ */}
      <section className="section-pad" style={{ textAlign: "center" }}>
        <div style={{ maxWidth: "640px", margin: "0 auto" }}>
          <Fade>
            <p style={{ fontSize: "15px", color: "#94A3B8", lineHeight: 1.8, fontStyle: "italic" }}>
              "I built Vigil because mid-market companies shouldn't need a €50K consultancy retainer just to understand whether their AI systems comply with the EU AI Act."
            </p>
            <div style={{ marginTop: "16px", fontSize: "14px", color: "#64748B" }}>
              — Massimo Tamanini, Founder
            </div>
          </Fade>
        </div>
      </section>

      {/* ═══ TESTIMONIAL ═══ */}
      <Fade>
        <div style={{ maxWidth: '680px', margin: '0 auto 48px', padding: '36px 40px', borderRadius: '14px', background: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.12)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '8px', left: '20px', fontSize: '80px', fontFamily: S, color: 'rgba(6,182,212,0.08)', lineHeight: 1, pointerEvents: 'none' }}>&ldquo;</div>
          <div style={{ position: 'absolute', bottom: '-10px', right: '20px', fontSize: '80px', fontFamily: S, color: 'rgba(6,182,212,0.08)', lineHeight: 1, pointerEvents: 'none' }}>&rdquo;</div>
          <p style={{ fontFamily: S, fontSize: 'clamp(16px,2.5vw,20px)', color: '#E2E8F0', lineHeight: 1.6, fontStyle: 'italic', marginBottom: '16px', position: 'relative' }}>
            &ldquo;We scanned our 6 AI systems in 12 minutes and had a clear action plan for the DPO meeting the next day. The Annex IV output alone saved us weeks of consultant time.&rdquo;
          </p>
          <div style={{ fontSize: '13px', color: '#64748B', fontFamily: B, position: 'relative' }}>
            Head of Compliance, mid-market fintech, Germany
          </div>
        </div>
      </Fade>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" className="section-pad-lg" style={{ background: "linear-gradient(180deg, transparent, rgba(99,102,241,0.02), transparent)" }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <Fade>
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <h2 style={{ fontFamily: S, fontSize: "clamp(28px, 3.5vw, 40px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.2, marginBottom: "10px" }}>
                Simple, transparent pricing
              </h2>
              <p style={{ fontSize: "15px", color: "#94A3B8" }}>Scan for free. Pay once for the full report.</p>
            </div>
          </Fade>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(12px,2vw,24px)', flexWrap: 'wrap', marginBottom: '32px', marginTop: '-8px' }}>
            {['✓ No demo call required', '✓ No six-figure contract', '✓ Results in 5 minutes'].map(s => (
              <span key={s} style={{ fontSize: '13px', color: '#64748B' }}>{s}</span>
            ))}
          </div>

          <div className="grid-3col">
            {[
              { name: "Free Scan", price: "€0", period: "", desc: "See where you stand today", features: ["AI risk classification for all systems", "Readiness score & gap analysis", "Priority action overview", "EU AI Act article citations"], cta: "Start Free Scan", ctaLink: "#scan", highlight: false, trackName: "pricing_discovery" },
              { name: "Assessment", price: "€199", period: " one-time", desc: "The report your board needs", features: ["Everything in Free Scan", "Professional PDF compliance report", "Annex IV deep dive for high-risk systems", "Full documentation checklists", "Compliance cost & timeline estimates", "Shareable with your team"], cta: "Start Free Scan", ctaLink: "#scan", highlight: true, trackName: "pricing_assessment" },
              { name: "Professional", price: "€499", period: "/mo", desc: "Ongoing compliance automation", features: ["Everything in Assessment", "Unlimited scans & systems", "Continuous monitoring & alerts", "Full documentation generator", "Regulatory intelligence feed", "Priority support"], cta: "Coming Soon", ctaLink: "#waitlist", highlight: false, comingSoon: true, trackName: "pricing_pro", opacity: 0.55 },
            ].map((t, i) => (
              <Fade key={t.name} delay={i * 0.08}>
                <div style={{
                  padding: "32px 26px", borderRadius: "14px", height: "100%", display: "flex", flexDirection: "column",
                  background: t.highlight ? "linear-gradient(180deg, rgba(99,102,241,0.07), rgba(6,182,212,0.03))" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${t.highlight ? "#6366F125" : "rgba(255,255,255,0.06)"}`, position: "relative",
                  opacity: t.opacity || 1, cursor: t.comingSoon ? "not-allowed" : "default",
                }}>
                  {t.highlight && <div style={{ position: "absolute", top: -1, left: "20%", right: "20%", height: "2px", background: "linear-gradient(90deg, transparent, #6366F1, transparent)" }} />}
                  <div style={{ fontSize: "13px", fontWeight: 600, color: t.highlight ? "#6366F1" : "#64748B", marginBottom: "4px" }}>{t.name}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "2px", marginBottom: "4px" }}>
                    <span style={{ fontFamily: S, fontSize: "34px", color: "#E2E8F0" }}>{t.price}</span>
                    {t.period && <span style={{ fontSize: "14px", color: "#64748B" }}>{t.period}</span>}
                  </div>
                  <div style={{ fontSize: "13px", color: "#64748B", marginBottom: "20px" }}>{t.desc}</div>
                  <div style={{ flex: 1, marginBottom: "20px" }}>
                    {t.features.map(f => (
                      <div key={f} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "9px" }}>
                        <span style={{ color: t.highlight ? "#06B6D4" : "#334155", fontSize: "11px" }}>✓</span>
                        <span style={{ fontSize: "13px", color: "#CBD5E1" }}>{f}</span>
                      </div>
                    ))}
                  </div>
                  <a href={t.comingSoon ? undefined : t.ctaLink} onClick={() => !t.comingSoon && trackCTA(t.trackName, t.ctaLink)} className={t.comingSoon ? "" : "cta-btn"} style={{
                    display: "block", textAlign: "center", padding: "12px", borderRadius: "8px", fontSize: "14px", fontWeight: 600,
                    background: t.comingSoon ? "#1E293B" : t.highlight ? "linear-gradient(135deg,#06B6D4,#6366F1)" : "transparent",
                    color: t.comingSoon ? "#475569" : t.highlight ? "#fff" : "#94A3B8", border: t.highlight ? "none" : "1px solid rgba(255,255,255,0.1)",
                    cursor: t.comingSoon ? "default" : "pointer", textDecoration: "none",
                  }}>{t.cta}</a>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SCAN CTA ═══ */}
      <section id="scan" className="section-pad-lg">
        <div style={{ maxWidth: "680px", margin: "0 auto" }}>
          <Fade>
            <div style={{ padding: "clamp(32px, 5vw, 52px) clamp(24px, 4vw, 44px)", borderRadius: "20px", textAlign: "center", position: "relative", overflow: "hidden", background: "linear-gradient(135deg, rgba(6,182,212,0.07), rgba(99,102,241,0.07))", border: "1px solid rgba(99,102,241,0.12)" }}>
              <div style={{ position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: "radial-gradient(circle at 55% 45%, rgba(6,182,212,0.05) 0%, transparent 50%)", pointerEvents: "none" }} />
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: "36px", marginBottom: "14px" }}>🛡</div>
                <h2 style={{ fontFamily: S, fontSize: "clamp(24px, 3.5vw, 30px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: "10px" }}>
                  Know your risk. Before the regulators do.
                </h2>
                <p style={{ fontSize: "15px", color: "#94A3B8", marginBottom: "30px", lineHeight: 1.6, maxWidth: "460px", margin: "0 auto 30px" }}>
                  Run a free compliance scan on your AI systems and get an instant readiness report with specific action items.
                </p>
                <a href="/scanner" onClick={() => trackCTA("scan_section_start", "/scanner")} className="cta-btn" style={{ display: "inline-block", padding: "16px 40px", borderRadius: "10px", fontSize: "17px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", boxShadow: "0 4px 24px rgba(99,102,241,0.3)" }}>
                  Start Free Compliance Scan →
                </a>
                <div style={{ display: "flex", justifyContent: "center", gap: "clamp(12px, 2.5vw, 20px)", marginTop: "18px", fontSize: "12px", color: "#64748B", flexWrap: "wrap" }}>
                  <span>✓ Free scan, no account needed</span>
                  <span>✓ 5 minutes</span>
                  <span>✓ Save results with a free account</span>
                </div>
              </div>
            </div>
          </Fade>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="section-pad" style={{ borderTop: "1px solid #ffffff06" }}>
        <div style={{ maxWidth: "680px", margin: "0 auto" }}>
          <Fade><h2 style={{ fontFamily: S, fontSize: "clamp(24px, 3.5vw, 30px)", fontWeight: 400, textAlign: "center", marginBottom: "36px" }}>Frequently asked questions</h2></Fade>
          {[
            { q: "Is this AI output legally reliable?", a: "Vigil AI gives you a structured starting point using the same analytical framework that compliance consultants apply — article-by-article risk assessment against the EU AI Act text. All output is clearly marked as preliminary and should be reviewed by qualified legal counsel before regulatory submission. Think of it as your first €30,000 of consulting work, done in minutes. The responsibility for final compliance decisions remains with your organisation." },
            { q: "Does the EU AI Act apply to my company?", a: "If you develop, deploy, or use AI systems within the EU — or if your AI system's outputs affect people in the EU — the Act very likely applies. It has extraterritorial scope similar to GDPR. This includes non-EU companies serving EU markets." },
            { q: "What counts as an 'AI system' under the Act?", a: "The definition is broad: any machine-based system that generates outputs like predictions, recommendations, decisions, or content that can influence its environment. This includes LLMs, chatbots, ML models, recommendation engines, automated decision systems, and even some rule-based systems." },
            { q: "What are the actual penalties?", a: "Up to €35M or 7% of global annual revenue for prohibited AI practices. Up to €15M or 3% for non-compliance with other requirements. Up to €7.5M or 1% for providing misleading information. For SMEs, these are capped proportionally." },
            { q: "When do I need to comply?", a: "Prohibited practices and AI literacy: already in effect (Feb 2025). General-purpose AI models: August 2025. High-risk AI systems: August 2, 2026. Some existing high-risk systems in regulated areas: August 2027." },
            { q: "What does the free scan actually include?", a: "The free Discovery scan gives you a full risk classification of all your AI systems against the Act's four-tier framework, citing specific articles. You'll see your readiness score, a risk distribution breakdown, and a prioritized list of what to address first. To download a professional PDF report, run Annex IV deep dives, or get full documentation checklists, upgrade to the Assessment report for a one-time €199." },
            { q: "Why does the Assessment report cost €199?", a: "Compliance consultants charge €50,000+ for what our AI generates in minutes: a professional PDF report with per-system risk analysis, Annex IV preliminary documentation, compliance cost estimates, and a full action plan. €199 is a fraction of the cost — and a fraction of the fines you'd face without it." },
            { q: "Is the scan results confidential?", a: "Yes. We don't store your data between sessions. Your scan results exist only in your browser and, if you purchase the Assessment, the PDF you download. We're building the paid product with enterprise-grade security — SOC 2 Type II is on our roadmap." },
            { q: "I already have a DPO. Why do I need this?", a: "DPOs are experts in data protection, not necessarily AI governance. The AI Act introduces entirely new concepts — risk classification, conformity assessments, technical documentation — that go well beyond GDPR. Vigil gives your DPO the tools to handle AI compliance without becoming an AI Act lawyer." },
          ].map((f, i) => (
            <Fade key={i} delay={i * 0.04}>
              <details style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "16px 0" }}
                open={openFaq === i}>
                <summary onClick={e => {
                  e.preventDefault();
                  const willOpen = openFaq !== i;
                  setOpenFaq(willOpen ? i : null);
                  trackFAQ(f.q, willOpen ? "open" : "close");
                }} style={{ fontSize: "15px", fontWeight: 500, color: "#E2E8F0", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  {f.q}
                  <span className="faq-icon" style={{ color: "#475569", fontSize: "20px", transition: "transform 0.2s", transform: openFaq === i ? "rotate(45deg)" : "rotate(0)", flexShrink: 0 }}>+</span>
                </summary>
                {openFaq === i && <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.75, marginTop: "12px", paddingRight: "24px", paddingBottom: "4px" }}>{f.a}</p>}
              </details>
            </Fade>
          ))}
        </div>
      </section>

      {/* ═══ WAITLIST / EMAIL CAPTURE (Enhanced with Social Proof) ═══ */}
      <section id="waitlist" className="section-pad-lg" style={{ background: "linear-gradient(180deg, transparent, rgba(6,182,212,0.02), transparent)" }}>
        <div style={{ maxWidth: "540px", margin: "0 auto", textAlign: "center" }}>
          <Fade>
            <div style={{ fontSize: "28px", marginBottom: "14px" }}>📬</div>
            <h2 style={{ fontFamily: S, fontSize: "clamp(24px, 3.5vw, 32px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: "10px" }}>
              Stay Ahead of Enforcement
            </h2>
            <p style={{ fontSize: "15px", color: "#94A3B8", lineHeight: 1.6, marginBottom: "20px", padding: "0 8px" }}>
              EU AI Act enforcement begins August 2026. Get deadline alerts, regulation updates, and compliance tips — no spam, only compliance-critical updates.
            </p>

            {/* Social proof */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "28px" }}>
              <AvatarStack count={5} />
              <span style={{ fontSize: "13px", color: "#64748B" }}>
                <strong style={{ color: "#94A3B8" }}>127</strong> compliance teams on the waitlist
              </span>
            </div>

            {emailState === "success" ? (
              <div style={{ padding: "24px", borderRadius: "14px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
                <div style={{ fontSize: "24px", marginBottom: "10px" }}>✅</div>
                <div style={{ fontSize: "16px", fontWeight: 600, color: "#10B981", marginBottom: "6px" }}>You're on the list!</div>
                <div style={{ fontSize: "14px", color: "#94A3B8", marginBottom: "20px", lineHeight: 1.5 }}>We'll email you when Professional is ready. In the meantime:</div>
                <a href="/scanner" onClick={() => trackCTA("waitlist_success_scan", "/scanner")} className="cta-btn" style={{
                  display: "inline-block", padding: "12px 28px", borderRadius: "10px", fontSize: "14px", fontWeight: 600,
                  color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)",
                }}>
                  Run Your Free Compliance Scan →
                </a>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", gap: "8px", maxWidth: "420px", margin: "0 auto" }}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); if (emailError) setEmailError(""); if (emailState === "error") setEmailState("idle"); }}
                    onKeyDown={e => e.key === "Enter" && handleEmailSubmit()}
                    placeholder="you@company.eu"
                    aria-label="Email address"
                    style={{
                      flex: 1, padding: "14px 16px", borderRadius: "10px", fontSize: "14px",
                      border: `1px solid ${emailError ? "#EF4444" : "#1E293B"}`,
                      background: "#0B1222", color: "#E2E8F0", outline: "none",
                      fontFamily: "'DM Sans', sans-serif", minWidth: 0,
                    }}
                    onFocus={e => { if (!emailError) e.target.style.borderColor = "#6366F1"; }}
                    onBlur={e => { if (!emailError) e.target.style.borderColor = "#1E293B"; }}
                  />
                  <button
                    onClick={handleEmailSubmit}
                    disabled={emailState === "submitting"}
                    className="cta-btn"
                    style={{
                      padding: "14px 24px", borderRadius: "10px", fontSize: "14px", fontWeight: 600,
                      color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)",
                      border: "none", cursor: emailState === "submitting" ? "wait" : "pointer",
                      opacity: emailState === "submitting" ? 0.7 : 1,
                      fontFamily: "'DM Sans', sans-serif", flexShrink: 0, whiteSpace: "nowrap",
                      display: "flex", alignItems: "center", gap: "8px",
                    }}
                  >
                    {emailState === "submitting" && (
                      <span style={{
                        width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff", borderRadius: "50%", animation: "spinner 0.6s linear infinite",
                        display: "inline-block", flexShrink: 0,
                      }} />
                    )}
                    {emailState === "submitting" ? "Joining..." : "Get Deadline Alerts"}
                  </button>
                </div>
                {emailError && <div style={{ fontSize: "12px", color: "#EF4444", marginTop: "8px" }}>{emailError}</div>}
                {emailState === "error" && !emailError && <div style={{ fontSize: "12px", color: "#EF4444", marginTop: "8px" }}>Something went wrong. Please try again.</div>}
                <div style={{ fontSize: "11px", color: "#475569", marginTop: "12px" }}>
                  By joining, you agree to our <a href="/privacy" style={{ color: "#64748B", textDecoration: "underline" }}>Privacy Policy</a>. Unsubscribe anytime.
                </div>
              </div>
            )}
          </Fade>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="section-pad-lg" style={{ textAlign: "center" }}>
        <Fade>
          <h2 style={{ fontFamily: S, fontSize: "clamp(26px, 3.5vw, 40px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: "14px", lineHeight: 1.2 }}>
            <span style={{ color: "#F87171" }}>{cd.days} days</span> is less time<br />than you think.
          </h2>
          <p style={{ fontSize: "15px", color: "#94A3B8", marginBottom: "28px", maxWidth: "440px", margin: "0 auto 28px", padding: "0 12px" }}>Companies that start now will be ready. Companies that wait will be scrambling. Which one are you?</p>
          <a href="#scan" onClick={() => trackCTA("final_cta_scan", "#scan")} className="cta-btn" style={{ display: "inline-block", padding: "16px 40px", borderRadius: "10px", fontSize: "17px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", boxShadow: "0 4px 24px rgba(99,102,241,0.3)" }}>
            Check My Compliance — Free →
          </a>
        </Fade>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ borderTop: "1px solid #ffffff06", padding: "36px 24px" }}>
        <div className="footer-inner" style={{ maxWidth: "960px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "22px", height: "22px", borderRadius: "5px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px" }}>🛡</div>
            <span style={{ fontSize: "14px", fontWeight: 700 }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
          </div>
          <div style={{ display: "flex", gap: "20px", fontSize: "12px", flexWrap: "wrap", justifyContent: "center" }}>
            <a href="/privacy" style={{ color: "#64748B", textDecoration: "none", transition: "color 0.2s" }}>Privacy Policy</a>
            <a href="/terms" style={{ color: "#64748B", textDecoration: "none", transition: "color 0.2s" }}>Terms of Service</a>
            <a href="/cookies" style={{ color: "#64748B", textDecoration: "none", transition: "color 0.2s" }}>Cookie Policy</a>
            <a href="/refund-policy" style={{ color: "#64748B", textDecoration: "none", transition: "color 0.2s" }}>Refund Policy</a>
          </div>
          <div style={{ fontSize: "12px", color: "#334155" }}>© 2026 Vigil AI • Built in Europe for European compliance</div>
        </div>
      </footer>

      {/* ═══ SEO: JSON-LD Structured Data ═══ */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "Vigil AI",
        "description": "EU AI Act compliance scanner for mid-market companies. Free AI risk classification and readiness scoring. Professional Assessment report with Annex IV deep dives for €199.",
        "url": "https://vigilaiact.com",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "offers": [
          { "@type": "Offer", "price": "0", "priceCurrency": "EUR", "name": "Free Compliance Scan" },
          { "@type": "Offer", "price": "199", "priceCurrency": "EUR", "name": "Assessment Report", "priceValidUntil": "2026-12-31" }
        ],
        "creator": { "@type": "Organization", "name": "Vigil AI", "url": "https://vigilaiact.com" }
      }) }} />
    </div>
  );
}

export default function VigilLanding() {
  return (
    <LandingErrorBoundary>
      <VigilLandingInner />
    </LandingErrorBoundary>
  );
}
