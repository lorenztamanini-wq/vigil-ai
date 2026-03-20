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

export default function TermsOfService() {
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
    { id: "acceptance", label: "Acceptance" },
    { id: "service", label: "The Service" },
    { id: "accounts", label: "Accounts & Access" },
    { id: "payments", label: "Payments & Refunds" },
    { id: "acceptable-use", label: "Acceptable Use" },
    { id: "ip", label: "Intellectual Property" },
    { id: "disclaimer", label: "Disclaimers" },
    { id: "liability", label: "Limitation of Liability" },
    { id: "indemnification", label: "Indemnification" },
    { id: "termination", label: "Termination" },
    { id: "changes", label: "Changes" },
    { id: "governing-law", label: "Governing Law" },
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
          <h1 style={{ fontFamily: S, fontSize: "clamp(30px, 5vw, 44px)", fontWeight: 400, letterSpacing: "-0.03em", marginBottom: "12px" }}>Terms of Service</h1>
          <p style={{ fontSize: "14px", color: "#64748B" }}>Last updated: {LAST_UPDATED}</p>
        </div>
      </div>

      {/* Body */}
      <div className="legal-layout" style={{ maxWidth: "800px", margin: "0 auto", padding: "48px 24px 80px", display: "flex", gap: "48px" }}>
        <aside className="legal-sidebar" style={{ width: "180px", flexShrink: 0, position: "sticky", top: "80px", alignSelf: "flex-start" }}>
          <div style={{ fontSize: "10px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px" }}>On this page</div>
          {tocItems.map(t => (
            <a key={t.id} href={`#${t.id}`} className="legal-toc-link">{t.label}</a>
          ))}
        </aside>

        <main style={{ flex: 1, minWidth: 0 }}>
          <P>These Terms of Service ("Terms") govern your access to and use of the Vigil AI website and compliance scanning service at vigilaiact.com (the "Service"). By accessing or using the Service, you agree to be bound by these Terms.</P>

          <Section id="acceptance" title="1. Acceptance of Terms">
            <P>By accessing or using the Service, you confirm that you are at least 18 years old and have the legal capacity to enter into a binding agreement. If you are using the Service on behalf of an organisation, you represent that you have authority to bind that organisation to these Terms.</P>
            <P>If you do not agree with these Terms, you must not use the Service.</P>
          </Section>

          <Section id="service" title="2. Description of the Service">
            <P>Vigil AI provides an AI-powered compliance scanning tool that helps organisations assess their AI systems against the requirements of the EU Artificial Intelligence Act (Regulation (EU) 2024/1689).</P>
            <P>The Service is offered in tiers:</P>
            <P><Strong>Discovery (free):</Strong></P>
            <ul className="legal-list">
              <li>AI system risk classification (up to 3 systems) against the EU AI Act's four-tier framework</li>
              <li>Compliance readiness scoring and gap analysis</li>
              <li>Priority action overview and EU AI Act article citations</li>
            </ul>
            <P><Strong>Assessment (paid, one-time):</Strong></P>
            <ul className="legal-list">
              <li>Everything in Discovery, with unlimited AI systems</li>
              <li>Professional downloadable PDF compliance report</li>
              <li>Annex IV deep-dive documentation analysis for high-risk systems</li>
              <li>Full documentation checklists, compliance cost and timeline estimates</li>
            </ul>
            <P>Additional paid tiers (Professional, Enterprise) may be introduced in the future and will be described in updates to these Terms.</P>
            <div style={{ padding: "14px 18px", borderRadius: "10px", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", marginBottom: "14px" }}>
              <P style={{ marginBottom: 0 }}><Strong>Important:</Strong> The Service provides AI-generated informational guidance only. It does not constitute legal advice. Vigil AI is not a law firm and does not provide legal services. You should consult qualified legal counsel for definitive compliance determinations and regulatory advice.</P>
            </div>
          </Section>

          <Section id="accounts" title="3. Accounts & Access">
            <P>The free Discovery scan does not require an account or payment. The paid Assessment report is available as a one-time purchase through our checkout process, and does not require account creation.</P>
            <P>We reserve the right to suspend or terminate access to the Service at our discretion if these Terms are violated.</P>
          </Section>

          <Section id="payments" title="4. Payments, Pricing & Refunds">
            <P><Strong>Merchant of Record:</Strong> All payments for the Service are processed by LemonSqueezy (Lemon Squeezy, LLC), which acts as our Merchant of Record. When you purchase the Assessment report, your transaction is with LemonSqueezy, who handles payment processing, invoicing, and applicable tax collection on our behalf. LemonSqueezy's terms of service apply to your payment transaction.</P>
            <P><Strong>Pricing:</Strong> The current price for the Assessment report is displayed at the point of purchase. Prices are in euros (€) and include applicable taxes. We reserve the right to change pricing at any time; any price change will not affect purchases already completed.</P>
            <P><Strong>VAT:</Strong> LemonSqueezy automatically calculates and collects the applicable Value Added Tax (VAT) based on your location. A valid VAT invoice will be provided with your purchase.</P>
            <P><Strong>Delivery:</Strong> The Assessment report features (PDF download, Annex IV deep dives, unlimited systems) are unlocked instantly upon successful payment. Delivery is digital and immediate.</P>
            <P><Strong>Refunds:</Strong> Because the Service delivers digital content that is accessible immediately upon purchase, you acknowledge that you lose your right of withdrawal under the EU Consumer Rights Directive (2011/83/EU) once the Assessment features are made available to you. However, if you experience a genuine technical issue that prevents you from accessing the features you paid for, contact us at <a href="mailto:legal@vigilaiact.com" style={{ color: "#06B6D4" }}>legal@vigilaiact.com</a> and we will work to resolve the issue or provide a refund at our discretion.</P>
            <P><Strong>Chargebacks:</Strong> If you believe a charge was made in error, please contact us before initiating a chargeback with your bank, so we can resolve the issue directly.</P>
          </Section>

          <Section id="acceptable-use" title="5. Acceptable Use">
            <P>You agree not to:</P>
            <ul className="legal-list">
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to reverse-engineer, decompile, or extract the underlying AI models or algorithms</li>
              <li>Use automated tools (bots, scrapers) to access the Service in a manner that imposes unreasonable load</li>
              <li>Interfere with or disrupt the Service's infrastructure or security</li>
              <li>Impersonate another person or entity</li>
              <li>Use the Service to generate misleading compliance certifications or documentation for fraudulent purposes</li>
            </ul>
          </Section>

          <Section id="ip" title="6. Intellectual Property">
            <P><Strong>Our IP:</Strong> The Service, including its design, code, and AI-powered classification service, is owned by or licensed to Vigil AI and protected by applicable intellectual property laws. These Terms do not grant you any ownership rights in the Service.</P>
            <P><Strong>Your Data:</Strong> You retain ownership of all data you input into the Service. We do not claim ownership of your company information, AI system descriptions, or scan results.</P>
            <P><Strong>Reports:</Strong> You may use the PDF compliance reports generated by the Service for your internal business purposes, including sharing with your board, legal team, or advisors. You may not resell or commercially redistribute the reports.</P>
          </Section>

          <Section id="disclaimer" title="7. Disclaimers">
            <P>THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.</P>
            <P>Specifically, we do not warrant that:</P>
            <ul className="legal-list">
              <li>The AI-generated risk classifications are legally definitive or exhaustive</li>
              <li>Using the Service guarantees compliance with the EU AI Act or any other regulation</li>
              <li>The Service will be uninterrupted, error-free, or free of harmful components</li>
              <li>The regulatory information is complete or current at the time of your scan</li>
            </ul>
            <P>The EU AI Act is a new and evolving regulation. National implementation, regulatory guidance, and interpretive case law may affect how the Act applies to your specific circumstances.</P>
          </Section>

          <Section id="liability" title="8. Limitation of Liability">
            <P>TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, VIGIL AI SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF REVENUE, PROFITS, DATA, OR BUSINESS OPPORTUNITIES, ARISING FROM YOUR USE OF THE SERVICE.</P>
            <P>Our total aggregate liability for any claims arising from or relating to the Service shall not exceed the greater of: (a) the total amount you have paid to us in the twelve (12) months preceding the claim, or (b) €200.</P>
            <P>Nothing in these Terms limits our liability for fraud, gross negligence, or any liability that cannot be excluded under applicable law.</P>
          </Section>

          <Section id="indemnification" title="9. Indemnification">
            <P>You agree to indemnify and hold Vigil AI harmless from any claims, damages, losses, or expenses (including reasonable legal fees) arising from your use of the Service, your violation of these Terms, or your violation of any third-party rights.</P>
          </Section>

          <Section id="termination" title="10. Termination">
            <P>We may suspend or terminate your access to the Service at any time, with or without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.</P>
            <P>Upon termination, provisions that by their nature should survive (including Sections 6, 7, 8, 9, and 12) will remain in effect.</P>
          </Section>

          <Section id="changes" title="11. Changes to These Terms">
            <P>We reserve the right to modify these Terms at any time. We will update the "Last updated" date at the top of this page. Material changes will be communicated through a notice on the Service. Your continued use of the Service after changes constitutes acceptance of the revised Terms.</P>
          </Section>

          <Section id="governing-law" title="12. Governing Law & Dispute Resolution">
            <P>These Terms are governed by the laws of [MEMBER STATE].</P>
            <P>Any disputes arising from or relating to these Terms or the Service shall be subject to the exclusive jurisdiction of the courts of [MEMBER STATE], without prejudice to mandatory consumer protection provisions of your country of residence.</P>
          </Section>

          <Section id="contact" title="13. Contact Us">
            <P>For questions about these Terms:</P>
            <P>
              Email: <a href="mailto:legal@vigilaiact.com" style={{ color: "#06B6D4" }}>legal@vigilaiact.com</a><br />
              Subject line: "Terms Inquiry"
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
