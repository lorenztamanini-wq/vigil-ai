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

export default function PrivacyPolicy() {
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
    { id: "who", label: "Who We Are" },
    { id: "collect", label: "What We Collect" },
    { id: "use", label: "How We Use Your Data" },
    { id: "legal-basis", label: "Legal Basis" },
    { id: "sharing", label: "Data Sharing" },
    { id: "retention", label: "Data Retention" },
    { id: "rights", label: "Your Rights" },
    { id: "cookies", label: "Cookies" },
    { id: "international", label: "International Transfers" },
    { id: "security", label: "Security" },
    { id: "changes", label: "Changes" },
    { id: "contact", label: "Contact" },
  ];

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
          <h1 style={{ fontFamily: S, fontSize: "clamp(30px, 5vw, 44px)", fontWeight: 400, letterSpacing: "-0.03em", marginBottom: "12px" }}>Privacy Policy</h1>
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
          <P>This Privacy Policy explains how Vigil AI ("we", "us", "our") collects, uses, and protects your personal data when you use our website and compliance scanning service at vigilaiact.com (the "Service").</P>
          <P>We are committed to protecting your privacy and processing your personal data in compliance with the General Data Protection Regulation (EU) 2016/679 ("GDPR") and applicable national data protection laws.</P>

          <Section id="who" title="1. Who We Are">
            <P><Strong>Data Controller:</Strong> Vigil AI<br />
            Address: [REGISTERED ADDRESS]<br />
            [MEMBER STATE], European Union<br />
            Email: privacy@vigilaiact.com</P>
            <P>If you have questions about how we process your data, contact us at privacy@vigilaiact.com.</P>
          </Section>

          <Section id="collect" title="2. What We Collect">
            <P>We collect the following categories of personal data:</P>
            <P><Strong>Data you provide directly:</Strong></P>
            <ul className="legal-list">
              <li>Email address (when subscribing to deadline reminders or joining the waitlist)</li>
              <li>Company name, industry, and size (for compliance scanning)</li>
              <li>Descriptions of AI systems you enter into the scanner</li>
            </ul>
            <P><Strong>Payment data (Assessment report purchases):</Strong></P>
            <ul className="legal-list">
              <li>Payments are processed by LemonSqueezy (our Merchant of Record). We do not directly collect, store, or have access to your full credit card number or payment credentials.</li>
              <li>LemonSqueezy shares with us: your name, email address, billing country, transaction amount, and order reference number — for the purpose of fulfilling your purchase and providing customer support.</li>
              <li>For LemonSqueezy's data handling practices, see <a href="https://www.lemonsqueezy.com/privacy" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">LemonSqueezy's Privacy Policy</a>.</li>
            </ul>
            <P><Strong>Data collected automatically:</Strong></P>
            <ul className="legal-list">
              <li>IP address (anonymized after 30 days)</li>
              <li>Browser type and version</li>
              <li>Pages visited and time spent</li>
              <li>Referring website</li>
              <li>Device type and screen resolution</li>
            </ul>
            <P><Strong>Data we do NOT collect:</Strong></P>
            <ul className="legal-list">
              <li>Your AI system descriptions are transmitted to our server and forwarded to Anthropic's API for classification. We do not persist scan results — they are returned to your browser and discarded.</li>
              <li>We do not directly collect or store credit card numbers, bank account details, or other payment credentials. All payment processing is handled by LemonSqueezy.</li>
            </ul>
          </Section>

          <Section id="use" title="3. How We Use Your Data">
            <P>We use your data for the following purposes:</P>
            <ul className="legal-list">
              <li><Strong>To provide the Service:</Strong> Processing your AI system information to generate compliance classifications and reports.</li>
              <li><Strong>To deliver reports:</Strong> Generating and enabling download of your PDF compliance report.</li>
              <li><Strong>To process payments:</Strong> Facilitating your Assessment report purchase through LemonSqueezy, including order fulfilment and providing purchase receipts.</li>
              <li><Strong>To communicate with you:</Strong> Sending compliance-relevant updates if you opt in via the waitlist or email subscription (you can unsubscribe at any time).</li>
              <li><Strong>To improve the Service:</Strong> Analyzing anonymized, aggregated usage patterns to improve our scanning accuracy and user experience.</li>
              <li><Strong>To ensure security:</Strong> Detecting and preventing abuse of the Service.</li>
            </ul>
          </Section>

          <Section id="legal-basis" title="4. Legal Basis for Processing">
            <P>Under the GDPR, we process your data on the following legal bases:</P>
            <ul className="legal-list">
              <li><Strong>Consent (Art. 6(1)(a)):</Strong> For marketing communications and non-essential cookies.</li>
              <li><Strong>Contractual necessity (Art. 6(1)(b)):</Strong> For providing the compliance scanning service you request.</li>
              <li><Strong>Legitimate interest (Art. 6(1)(f)):</Strong> For service improvement and security, where our interest does not override your rights.</li>
            </ul>
          </Section>

          <Section id="sharing" title="5. Data Sharing">
            <P>We do not sell your personal data. We share data only with:</P>
            <ul className="legal-list">
              <li><Strong>AI processing providers:</Strong> Your AI system descriptions are sent to Anthropic's Claude API for classification. This data is processed per Anthropic's data processing terms and is not used to train models. See <a href="https://www.anthropic.com/privacy" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">Anthropic's Privacy Policy</a>.</li>
              <li><Strong>Payment processor:</Strong> LemonSqueezy (Lemon Squeezy, LLC) processes payments as our Merchant of Record. When you purchase the Assessment report, LemonSqueezy receives your payment details, name, email, and billing address to process the transaction and handle tax compliance. LemonSqueezy is based in the United States and processes EU personal data under Standard Contractual Clauses. See <a href="https://www.lemonsqueezy.com/privacy" style={{ color: "#06B6D4" }} target="_blank" rel="noopener noreferrer">LemonSqueezy's Privacy Policy</a>.</li>
              <li><Strong>Hosting and infrastructure providers:</Strong> Located in the EU/EEA, bound by data processing agreements.</li>
              <li><Strong>Legal requirements:</Strong> If required by law, regulation, or valid legal process.</li>
            </ul>
          </Section>

          <Section id="retention" title="6. Data Retention">
            <P><Strong>Scan data:</Strong> Not stored. Processed entirely in your browser session. Note: if you purchase an Assessment report, your email address is stored in our payment verification system to enable report access.</P>
            <P><Strong>Payment records:</Strong> Transaction records (order reference, email, amount, date) are retained for 7 years to comply with EU tax and accounting obligations. Full payment credentials are held only by LemonSqueezy per their retention policies.</P>
            <P><Strong>Contact information:</Strong> Retained for as long as you remain on our mailing list. Deleted within 30 days of unsubscription.</P>
            <P><Strong>Anonymized analytics:</Strong> Retained for up to 26 months.</P>
            <P><Strong>Server logs:</Strong> IP addresses anonymized after 30 days. Logs deleted after 90 days.</P>
          </Section>

          <Section id="rights" title="7. Your Rights">
            <P>Under the GDPR, you have the right to:</P>
            <ul className="legal-list">
              <li><Strong>Access</Strong> your personal data (Art. 15)</li>
              <li><Strong>Rectify</Strong> inaccurate data (Art. 16)</li>
              <li><Strong>Erase</Strong> your data ("right to be forgotten") (Art. 17)</li>
              <li><Strong>Restrict</Strong> processing (Art. 18)</li>
              <li><Strong>Data portability</Strong> (Art. 20)</li>
              <li><Strong>Object</Strong> to processing (Art. 21)</li>
              <li><Strong>Withdraw consent</Strong> at any time (Art. 7(3))</li>
            </ul>
            <P>To exercise any of these rights, email us at <a href="mailto:privacy@vigilaiact.com" style={{ color: "#06B6D4" }}>privacy@vigilaiact.com</a>. We will respond within 30 days.</P>
            <P>You also have the right to lodge a complaint with your national data protection supervisory authority.</P>
          </Section>

          <Section id="cookies" title="8. Cookies">
            <P>We use cookies to operate and improve the Service. For full details, see our <a href="/cookies" style={{ color: "#06B6D4" }}>Cookie Policy</a>.</P>
            <P>Essential cookies are required for the Service to function. Analytics and marketing cookies are only set with your consent.</P>
          </Section>

          <Section id="international" title="9. International Transfers">
            <P>Your data may be processed outside the EU/EEA by the following US-based providers:</P>
            <ul className="legal-list">
              <li><Strong>Anthropic</Strong> (AI classification): Governed by Standard Contractual Clauses (SCCs) approved by the European Commission.</li>
              <li><Strong>LemonSqueezy</Strong> (payment processing): Governed by Standard Contractual Clauses (SCCs) as part of their Merchant of Record obligations.</li>
            </ul>
            <P>All other data processing occurs within the EU/EEA.</P>
          </Section>

          <Section id="security" title="10. Security">
            <P>We implement appropriate technical and organisational measures to protect your personal data, including encryption in transit (TLS), access controls, and regular security reviews.</P>
            <P>We are committed to maintaining appropriate security standards.</P>
          </Section>

          <Section id="changes" title="11. Changes to This Policy">
            <P>We may update this Privacy Policy from time to time. We will notify you of material changes by updating the "Last updated" date at the top of this page. For significant changes affecting your rights, we will provide prominent notice on the Service.</P>
          </Section>

          <Section id="contact" title="12. Contact Us">
            <P>For any questions about this Privacy Policy or your personal data:</P>
            <P>
              Email: <a href="mailto:privacy@vigilaiact.com" style={{ color: "#06B6D4" }}>privacy@vigilaiact.com</a><br />
              Subject line: "Privacy Inquiry"
            </P>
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
