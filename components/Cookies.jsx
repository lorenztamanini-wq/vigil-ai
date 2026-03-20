"use client";
import { useState, useEffect } from "react";

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const h = () => setY(window.scrollY || 0);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return y;
}

const LAST_UPDATED = "18 March 2026";

export default function CookiePolicy() {
  const scrollY = useScrollY();
  const S = "'Instrument Serif', Georgia, serif";
  const B = "'DM Sans', -apple-system, sans-serif";

  const Section = ({ id, title, children }) => (
    <section id={id} style={{ marginBottom: "40px" }}>
      <h2 style={{ fontFamily: S, fontSize: "clamp(20px, 3vw, 26px)", fontWeight: 400, color: "#E2E8F0", marginBottom: "14px", letterSpacing: "-0.02em" }}>{title}</h2>
      <div style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.75 }}>{children}</div>
    </section>
  );

  const P = ({ children, style: s }) => <p style={{ marginBottom: "14px", ...s }}>{children}</p>;
  const Strong = ({ children }) => <strong style={{ color: "#CBD5E1", fontWeight: 600 }}>{children}</strong>;

  const CookieTable = ({ cookies }) => (
    <div style={{ overflowX: "auto", marginBottom: "14px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", minWidth: "500px" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #1E293B" }}>
            {["Cookie", "Purpose", "Duration", "Type"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "10px 12px", color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "10px" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cookies.map((c, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #111827" }}>
              <td style={{ padding: "10px 12px", color: "#06B6D4", fontFamily: "'DM Sans', monospace", fontWeight: 500 }}>{c.name}</td>
              <td style={{ padding: "10px 12px", color: "#94A3B8" }}>{c.purpose}</td>
              <td style={{ padding: "10px 12px", color: "#94A3B8" }}>{c.duration}</td>
              <td style={{ padding: "10px 12px" }}>
                <span style={{
                  fontSize: "10px", padding: "2px 8px", borderRadius: "10px", fontWeight: 600,
                  background: c.type === "Essential" ? "#10B98120" : c.type === "Analytics" ? "#6366F120" : "#F59E0B20",
                  color: c.type === "Essential" ? "#10B981" : c.type === "Analytics" ? "#818CF8" : "#F59E0B",
                }}>{c.type}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ background: "#050A12", color: "#E2E8F0", fontFamily: B, minHeight: "100vh" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        ::selection { background: #6366F140; }
        .legal-toc-link { color: #64748B; text-decoration: none; font-size: 13px; display: block; padding: 5px 0; transition: color 0.2s; }
        .legal-toc-link:hover { color: #06B6D4; }
        .legal-list { padding-left: 20px; margin-bottom: 14px; }
        .legal-list li { margin-bottom: 6px; }
        @media (max-width: 768px) {
          .legal-layout { flex-direction: column !important; }
          .legal-sidebar { display: none !important; }
        }
      `}</style>

      {/* Nav */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, padding: "14px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrollY > 20 ? "rgba(5,10,18,0.92)" : "transparent",
        backdropFilter: scrollY > 20 ? "blur(16px)" : "none",
        borderBottom: scrollY > 20 ? "1px solid #ffffff08" : "none",
        transition: "all 0.3s",
      }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>🛡</div>
          <span style={{ fontSize: "17px", fontWeight: 700, color: "#E2E8F0", letterSpacing: "-0.02em" }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
        </a>
        <a href="/" style={{ fontSize: "13px", color: "#94A3B8", textDecoration: "none" }}>← Back to Home</a>
      </nav>

      {/* Header */}
      <div style={{ padding: "120px 24px 48px", borderBottom: "1px solid #ffffff06" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#06B6D4", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>Legal</div>
          <h1 style={{ fontFamily: S, fontSize: "clamp(30px, 5vw, 44px)", fontWeight: 400, letterSpacing: "-0.03em", marginBottom: "12px" }}>Cookie Policy</h1>
          <p style={{ fontSize: "14px", color: "#64748B" }}>Last updated: {LAST_UPDATED}</p>
        </div>
      </div>

      {/* Body */}
      <div className="legal-layout" style={{ maxWidth: "800px", margin: "0 auto", padding: "48px 24px 80px", display: "flex", gap: "48px" }}>
        <aside className="legal-sidebar" style={{ width: "180px", flexShrink: 0, position: "sticky", top: "80px", alignSelf: "flex-start" }}>
          <div style={{ fontSize: "10px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px" }}>On this page</div>
          {[
            { id: "what", label: "What Are Cookies" },
            { id: "how", label: "How We Use Them" },
            { id: "essential", label: "Essential Cookies" },
            { id: "analytics", label: "Analytics Cookies" },
            { id: "marketing", label: "Marketing Cookies" },
            { id: "manage", label: "Managing Cookies" },
            { id: "changes", label: "Changes" },
            { id: "contact", label: "Contact" },
          ].map(t => (
            <a key={t.id} href={`#${t.id}`} className="legal-toc-link">{t.label}</a>
          ))}
        </aside>

        <main style={{ flex: 1, minWidth: 0 }}>
          <P>This Cookie Policy explains how Vigil AI ("we", "us") uses cookies and similar tracking technologies when you visit vigilaiact.com (the "Service").</P>

          <Section id="what" title="1. What Are Cookies">
            <P>Cookies are small text files placed on your device when you visit a website. They are widely used to make websites work efficiently, provide functionality, and give website operators information about usage patterns.</P>
            <P>Similar technologies include local storage, session storage, and pixel tags, which function comparably to cookies.</P>
          </Section>

          <Section id="how" title="2. How We Use Cookies">
            <P>We use a minimal number of cookies:</P>
            <ul className="legal-list">
              <li><Strong>Essential cookies</Strong> — required for the Service to function. Cannot be disabled.</li>
            </ul>
            <P>We use Plausible Analytics for usage insights, which is cookieless by design.</P>
          </Section>

          <Section id="essential" title="3. Essential Cookies">
            <P>These cookies are strictly necessary for the Service to operate.</P>
            <CookieTable cookies={[
              { name: "vigil_consent", purpose: "Stores your cookie consent preferences", duration: "12 months", type: "Essential" },
            ]} />
          </Section>

          <Section id="analytics" title="4. Analytics">
            <P>We use Plausible Analytics, a privacy-focused, EU-hosted analytics provider. Plausible is cookieless by design — it does not use cookies and does not collect personal data. No data is shared with third parties.</P>
            <P>Analytics data is only collected after you provide consent via our cookie banner.</P>
          </Section>

          <Section id="marketing" title="5. Marketing Cookies">
            <P>We do not currently set any marketing cookies. If this changes in the future, we will update this policy and request your consent before setting any marketing cookies.</P>
          </Section>

          <Section id="manage" title="6. Managing Your Cookies">
            <P><Strong>Cookie consent banner:</Strong> When you first visit the Service, you will see a consent banner that allows you to accept or reject non-essential cookies. You can withdraw consent at any time by clearing your browser cookies or contacting us at privacy@vigilaiact.com.</P>
            <P><Strong>Browser settings:</Strong> Most browsers allow you to block or delete cookies through their settings. Note that blocking essential cookies may impair the functionality of the Service.</P>
            <P>Common browser cookie settings:</P>
            <ul className="legal-list">
              <li><a href="https://support.google.com/chrome/answer/95647" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Google Chrome</a></li>
              <li><a href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Mozilla Firefox</a></li>
              <li><a href="https://support.apple.com/en-us/105082" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Safari</a></li>
              <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Microsoft Edge</a></li>
            </ul>
            <P><Strong>Opt-out of analytics:</Strong> Plausible Analytics respects browser Do Not Track (DNT) settings. You can also exclude yourself by visiting your <a href="https://plausible.io/docs/excluding" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Plausible exclusion page</a>.</P>
          </Section>

          <Section id="changes" title="7. Changes to This Policy">
            <P>We may update this Cookie Policy to reflect changes in our practices or for legal, regulatory, or operational reasons. The "Last updated" date at the top of this page indicates when it was last revised.</P>
          </Section>

          <Section id="contact" title="8. Contact Us">
            <P>For questions about our use of cookies:</P>
            <P>
              Email: <a href="mailto:privacy@vigilaiact.com" style={{ color: "#06B6D4" }}>privacy@vigilaiact.com</a><br />
              Subject line: "Cookie Inquiry"
            </P>
            <P>For general privacy questions, see our <a href="/privacy" style={{ color: "#06B6D4" }}>Privacy Policy</a>.</P>
          </Section>
        </main>
      </div>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #ffffff06", padding: "36px 24px" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "22px", height: "22px", borderRadius: "5px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px" }}>🛡</div>
            <span style={{ fontSize: "14px", fontWeight: 700 }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
          </div>
          <div style={{ display: "flex", gap: "20px", fontSize: "12px" }}>
            <a href="/privacy" style={{ color: "#64748B", textDecoration: "none" }}>Privacy</a>
            <a href="/terms" style={{ color: "#64748B", textDecoration: "none" }}>Terms</a>
            <a href="/cookies" style={{ color: "#64748B", textDecoration: "none" }}>Cookies</a>
            <a href="/refund-policy" style={{ color: "#64748B", textDecoration: "none" }}>Refund Policy</a>
          </div>
          <div style={{ fontSize: "12px", color: "#475569" }}>© 2026 Vigil AI</div>
        </div>
      </footer>
    </div>
  );
}
