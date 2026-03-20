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

const LAST_UPDATED = "20 March 2026";

export default function RefundPolicy() {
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

  const tocItems = [
    { id: "overview", label: "Overview" },
    { id: "eligibility", label: "Eligibility" },
    { id: "how-to-request", label: "How to Request" },
    { id: "processing", label: "Processing" },
    { id: "exceptions", label: "Exceptions" },
    { id: "eu-rights", label: "EU Consumer Rights" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <div style={{ background: "#050A12", color: "#E2E8F0", fontFamily: B, minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Instrument+Serif&display=swap');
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
          <h1 style={{ fontFamily: S, fontSize: "clamp(30px, 5vw, 44px)", fontWeight: 400, letterSpacing: "-0.03em", marginBottom: "12px" }}>Refund Policy</h1>
          <p style={{ fontSize: "14px", color: "#64748B" }}>Last updated: {LAST_UPDATED}</p>
        </div>
      </div>

      {/* Body */}
      <div className="legal-layout" style={{ maxWidth: "800px", margin: "0 auto", padding: "48px 24px 80px", display: "flex", gap: "48px" }}>

        {/* Sidebar TOC */}
        <aside className="legal-sidebar" style={{ width: "180px", flexShrink: 0, position: "sticky", top: "80px", alignSelf: "flex-start" }}>
          <div style={{ fontSize: "10px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px" }}>On this page</div>
          {tocItems.map(t => (
            <a key={t.id} href={`#${t.id}`} className="legal-toc-link">{t.label}</a>
          ))}
        </aside>

        {/* Content */}
        <main style={{ flex: 1, minWidth: 0 }}>
          <P>This Refund Policy explains when and how you can request a refund for purchases made through Vigil AI at vigilaiact.com (the "Service"). We want you to be fully satisfied with your purchase.</P>

          <Section id="overview" title="1. Overview">
            <P>Vigil AI offers a digital compliance assessment product — the <Strong>EU AI Act Assessment Report</Strong> — as a one-time purchase. Because our product is a digital service delivered immediately upon purchase, specific conditions apply to refund eligibility.</P>
            <P>All payments are processed by <Strong>Paddle</Strong>, our Merchant of Record, which handles billing, tax compliance, and refund processing on our behalf.</P>
          </Section>

          <Section id="eligibility" title="2. Refund Eligibility">
            <P>You are eligible for a full refund if:</P>
            <ul className="legal-list">
              <li><Strong>Technical failure:</Strong> The Assessment Report could not be generated or delivered due to a technical error on our end.</li>
              <li><Strong>Duplicate purchase:</Strong> You were accidentally charged more than once for the same report.</li>
              <li><Strong>Service not as described:</Strong> The report delivered materially differs from the description provided on our website at the time of purchase.</li>
              <li><Strong>Request within 14 days:</Strong> You request a refund within 14 days of purchase and have not yet generated or downloaded your Assessment Report.</li>
            </ul>
            <P>We evaluate each refund request on a case-by-case basis and aim to resolve all requests fairly and promptly.</P>
          </Section>

          <Section id="how-to-request" title="3. How to Request a Refund">
            <P>To request a refund, please email us at:</P>
            <P style={{ padding: "14px 18px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <a href="mailto:support@vigilaiact.com" style={{ color: "#06B6D4" }}>support@vigilaiact.com</a><br />
              <span style={{ fontSize: "13px", color: "#64748B" }}>Subject line: "Refund Request — [Your Order Reference]"</span>
            </P>
            <P>Please include:</P>
            <ul className="legal-list">
              <li>Your order reference number or the email address used for purchase</li>
              <li>The reason for your refund request</li>
              <li>Any supporting details (e.g., screenshots of errors)</li>
            </ul>
          </Section>

          <Section id="processing" title="4. Refund Processing">
            <P><Strong>Response time:</Strong> We will acknowledge your refund request within 2 business days.</P>
            <P><Strong>Resolution time:</Strong> Approved refunds are processed within 5–10 business days of approval.</P>
            <P><Strong>Refund method:</Strong> Refunds are issued to the original payment method used for the purchase. Paddle handles the refund transaction on our behalf.</P>
            <P><Strong>Currency:</Strong> Refunds are issued in the same currency as the original transaction (EUR).</P>
          </Section>

          <Section id="exceptions" title="5. Exceptions">
            <P>Refunds may not be granted in the following circumstances:</P>
            <ul className="legal-list">
              <li><Strong>Report already generated and downloaded:</Strong> Once you have generated and downloaded your Assessment Report, the digital service has been fully delivered.</li>
              <li><Strong>Request after 14 days:</Strong> Refund requests submitted more than 14 days after purchase, unless the request is based on a technical failure or service not as described.</li>
              <li><Strong>Misuse:</Strong> If there is evidence the service was used in bad faith (e.g., generating the report and then requesting a refund).</li>
            </ul>
          </Section>

          <Section id="eu-rights" title="6. EU Consumer Rights">
            <P>If you are a consumer in the European Union, you have a statutory 14-day right of withdrawal under the <Strong>Consumer Rights Directive (2011/83/EU)</Strong>.</P>
            <P>However, in accordance with Article 16(m) of the Directive, the right of withdrawal may not apply to contracts for the supply of digital content not supplied on a tangible medium if the performance has begun with your prior express consent and your acknowledgement that you thereby lose your right of withdrawal.</P>
            <P>By initiating the generation of your Assessment Report, you expressly consent to the immediate performance of the digital service and acknowledge the loss of your right of withdrawal for that specific report.</P>
            <P>This does not affect your right to a refund for technical failures, duplicate charges, or services not as described.</P>
          </Section>

          <Section id="contact" title="7. Contact Us">
            <P>For any questions about this Refund Policy or to request a refund:</P>
            <P>
              Email: <a href="mailto:support@vigilaiact.com" style={{ color: "#06B6D4" }}>support@vigilaiact.com</a><br />
              Subject line: "Refund Request" or "Refund Policy Inquiry"
            </P>
            <P>We are committed to resolving any issues promptly and fairly.</P>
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
            <a href="/refund-policy" style={{ color: "#06B6D4", textDecoration: "none" }}>Refund Policy</a>
          </div>
          <div style={{ fontSize: "12px", color: "#475569" }}>© 2026 Vigil AI</div>
        </div>
      </footer>
    </div>
  );
}
