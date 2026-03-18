"use client";
import { useState } from "react";

export default function PDFPreview() {
  const [html, setHtml] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isLocal, setIsLocal] = useState(true);

  // Check hostname after mount (avoids SSR mismatch)
  if (typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    if (isLocal) setIsLocal(false);
  }
  if (!isLocal) {
    return <div style={{ minHeight: "100vh", background: "#050A12", color: "#64748B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>Not available</div>;
  }

  const generate = async () => {
    setLoading(true);
    const mockCompany = { name: "Acme Corp GmbH", industry: "Financial Services & Banking", size: "250–999 employees", euPresence: "Yes" };
    const mockSystems = [
      { name: "AI-Powered Recruitment Tool", category: "HR / Employment", desc: "CV screening and candidate ranking" },
      { name: "Credit Scoring / Lending AI", category: "Financial Services", desc: "Automated credit decisions" },
      { name: "AI Chatbot (Customer-Facing)", category: "Customer Service", desc: "Automated customer interactions" },
    ];
    const mockResults = {
      overall_readiness_score: 42,
      overall_summary: "Acme Corp GmbH has three AI systems requiring compliance attention before the August 2, 2026 deadline. Two high-risk systems require immediate conformity assessment and full Annex IV technical documentation.",
      top_3_risks: [
        "AI-Powered Recruitment Tool is HIGH risk under Annex III — requires full conformity assessment by Aug 2026",
        "Credit Scoring AI qualifies as HIGH risk under essential services — registration and documentation required",
        "Customer chatbot requires AI identity disclosure under Art. 50 transparency obligations",
      ],
      recommended_first_steps: [
        "Appoint a responsible person for AI Act compliance immediately",
        "Engage DPO to conduct preliminary high-risk AI system assessment",
        "Begin Annex IV technical documentation for recruitment tool",
        "Audit credit scoring model for Annex III Article 6 criteria",
        "Add AI disclosure notice to customer chatbot interface",
      ],
      estimated_compliance_cost: "€45,000–€90,000",
      compliance_timeline: "6–9 months",
      systems: [
        {
          name: "AI-Powered Recruitment Tool",
          risk_tier: "HIGH",
          confidence: 0.91,
          reasoning: "CV screening and candidate ranking systems fall explicitly under Annex III, Article 6(2)(a) — employment and workers management.",
          key_obligations: ["Register in EU AI Act database", "Conduct conformity assessment", "Prepare Annex IV technical documentation", "Implement human oversight mechanism", "Conduct fundamental rights impact assessment"],
          priority_actions: ["Appoint AI Act compliance officer", "Begin Annex IV documentation", "Implement human review for all AI-assisted decisions", "Conduct bias audit across protected characteristics"],
          estimated_effort: "High",
          deadline_relevance: "Must be compliant by August 2, 2026",
          annex_iv_required: true,
          documentation_needed: ["Technical documentation (Annex IV)", "Risk management system", "Data governance policy", "Human oversight procedures"],
        },
        {
          name: "Credit Scoring / Lending AI",
          risk_tier: "HIGH",
          confidence: 0.88,
          reasoning: "Credit scoring systems are explicitly listed in Annex III as high-risk AI systems used in essential private services.",
          key_obligations: ["Conformity assessment", "Registration in EU database", "Transparency to affected individuals", "Human oversight", "Accuracy and robustness requirements"],
          priority_actions: ["Audit model for Annex III criteria", "Prepare technical documentation", "Implement appeal mechanism for adverse decisions", "Review data governance for GDPR alignment"],
          estimated_effort: "High",
          deadline_relevance: "Must be compliant by August 2, 2026",
          annex_iv_required: true,
          documentation_needed: ["Technical documentation", "Conformity assessment report", "Post-market monitoring plan"],
        },
        {
          name: "AI Chatbot (Customer-Facing)",
          risk_tier: "LIMITED",
          confidence: 0.94,
          reasoning: "Customer-facing chatbots fall under Article 50 transparency obligations. Users must be informed they are interacting with an AI system.",
          key_obligations: ["Disclose AI nature to users", "Allow users to request human escalation", "Maintain interaction logs"],
          priority_actions: ["Add clear AI disclosure at conversation start", "Implement human handoff option", "Review chatbot persona for deceptive practices"],
          estimated_effort: "Low",
          deadline_relevance: "Art. 50 obligations active since February 2025",
          annex_iv_required: false,
          documentation_needed: ["Transparency notice", "User disclosure policy"],
        },
      ],
    };

    try {
      const { generatePDFReport } = await import("@/components/Scanner");
      const { html: reportHtml } = generatePDFReport(mockResults, mockCompany, mockSystems, {}, {});
      setHtml(reportHtml);
    } catch (err) {
      console.error("PDF preview error:", err);
      setHtml(`<p style="font-family:sans-serif;padding:40px;color:#EF4444">Error: ${err.message}. Ensure generatePDFReport is exported from Scanner.jsx.</p>`);
    }
    setLoading(false);
  };

  return (
    <div style={{ background: "#050A12", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif" }}>
      <div style={{ padding: "24px", borderBottom: "1px solid #1E293B", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>🛡</div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "#E2E8F0" }}>PDF Report Preview</div>
            <div style={{ fontSize: "11px", color: "#64748B" }}>Development tool — not visible in production</div>
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          style={{ padding: "10px 20px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", color: "#fff", border: "none", fontSize: "13px", fontWeight: 600, cursor: loading ? "wait" : "pointer", opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Generating..." : "Generate Preview Report"}
        </button>
      </div>
      {!html && (
        <div style={{ padding: "60px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📄</div>
          <div style={{ fontSize: "15px", color: "#94A3B8", maxWidth: "400px", margin: "0 auto" }}>
            Click Generate to render the full Assessment Report with mock company data and see exactly what paying customers receive.
          </div>
        </div>
      )}
      {html && (
        <div style={{ padding: "24px" }}>
          <div style={{ marginBottom: "12px", fontSize: "12px", color: "#64748B" }}>
            Rendering report HTML directly — this is exactly what html2pdf.js will convert to a PDF.
          </div>
          <iframe
            srcDoc={html}
            style={{ width: "100%", height: "90vh", border: "1px solid #1E293B", borderRadius: "10px", background: "#fff" }}
            title="PDF Report Preview"
          />
          <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
            <button onClick={() => {
              const w = window.open('', '_blank');
              if (!w) return;
              w.document.write(html);
              w.document.close();
            }} style={{
              padding: '10px 20px', borderRadius: '8px',
              background: '#1E293B', color: '#E2E8F0',
              border: '1px solid #334155', fontSize: '13px',
              fontWeight: 600, cursor: 'pointer',
            }}>
              Open in New Tab (then Cmd+P to save as PDF)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
