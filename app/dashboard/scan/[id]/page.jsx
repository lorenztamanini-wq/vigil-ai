"use client";
import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { generatePDFReport } from "@/components/Scanner";

const RISK_COLORS = { UNACCEPTABLE: "#DC2626", HIGH: "#D97706", LIMITED: "#2563EB", MINIMAL: "#059669" };
const RISK_LABELS = { UNACCEPTABLE: "Unacceptable", HIGH: "High Risk", LIMITED: "Limited", MINIMAL: "Minimal" };
const RISK_ICONS = { UNACCEPTABLE: "⛔", HIGH: "🔴", LIMITED: "🟡", MINIMAL: "🟢" };

export default function SavedScanPage() {
  const { user, isLoaded } = useUser();
  const { id } = useParams();
  const router = useRouter();
  const [scan, setScan] = useState(null);
  const [hasPaid, setHasPaid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [expandedSystem, setExpandedSystem] = useState(null);

  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch("/api/user-data")
      .then(r => r.json())
      .then(data => {
        const found = (data.scans || []).find(s => s.id === id);
        if (!found) { router.push("/dashboard"); return; }
        setScan(found);
        setHasPaid(data.hasPaid || false);
        setLoading(false);
      })
      .catch(() => { router.push("/dashboard"); });
  }, [isLoaded, user, id, router]);

  const [pdfError, setPdfError] = useState(null);

  const downloadPDF = async () => {
    if (!hasPaid || !scan?.results) return;
    setPdfGenerating(true);
    setPdfError(null);

    try {
      // Pass deep dive results and system details from saved scan data
      const deepDives = scan.deepDiveResults || scan.deepDives || {};
      const sysDetails = scan.systemDetails || {};
      const { html, refId } = generatePDFReport(scan.results, scan.company, scan.results.systems || [], sysDetails, deepDives);

      // Load html2pdf.js (cached after first load)
      if (!window.html2pdf) {
        await new Promise((res, rej) => {
          const s = document.createElement("script");
          s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
          s.onload = res; s.onerror = rej;
          document.head.appendChild(s);
        });
      }

      // Create off-screen container matching Scanner's setup
      const container = document.createElement("div");
      const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
      if (styleMatch) {
        const styleEl = document.createElement("style");
        styleEl.textContent = styleMatch[1];
        container.appendChild(styleEl);
      }
      container.insertAdjacentHTML("beforeend", bodyMatch ? bodyMatch[1] : html);
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.width = "794px";
      container.style.background = "#fff";
      container.style.color = "#1e293b";
      container.style.fontFamily = "'DM Sans', sans-serif";
      document.body.appendChild(container);

      // Wait for font loading with timeout
      await Promise.race([
        document.fonts?.ready || Promise.resolve(),
        new Promise(r => setTimeout(r, 3000)),
      ]);

      // Generate PDF blob
      const sanitizedName = (scan.company?.name || "report").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
      let pdfBlob;
      try {
        pdfBlob = await window.html2pdf()
          .set({
            margin: 0,
            filename: `VIGIL-AI_${sanitizedName}_${refId}.pdf`,
            image: { type: "jpeg", quality: 0.95 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true, logging: false },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["css", "legacy"], before: ".page-break" },
          })
          .from(container)
          .outputPdf("blob");
      } finally {
        if (container.parentNode) document.body.removeChild(container);
      }

      // Trigger download
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `VIGIL-AI_${sanitizedName}_${refId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      console.error("PDF generation error:", err);

      // Fallback: open HTML in new tab for manual save
      try {
        const deepDives = scan.deepDiveResults || scan.deepDives || {};
        const sysDetails = scan.systemDetails || {};
        const { html } = generatePDFReport(scan.results, scan.company, scan.results.systems || [], sysDetails, deepDives);
        const blob = new Blob([html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const w = window.open(url, "_blank");
        if (!w) {
          setPdfError("PDF generation failed and pop-up was blocked. Please allow pop-ups and try again.");
        }
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (fallbackErr) {
        setPdfError("Failed to generate the PDF report. Please try again.");
      }
    } finally {
      setPdfGenerating(false);
    }
  };

  if (loading || !scan) return (
    <div style={{ minHeight: "100vh", background: "#050A12", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: "13px", color: "#64748B", fontFamily: "'DM Sans',sans-serif" }}>Loading scan...</div>
    </div>
  );

  const systems = scan.results?.systems || [];
  const score = scan.score || 0;
  const scoreColor = score >= 70 ? "#10B981" : score >= 40 ? "#F59E0B" : "#EF4444";

  return (
    <div style={{ minHeight: "100vh", background: "#050A12", fontFamily: "'DM Sans',sans-serif", color: "#E2E8F0" }}>
      {/* Nav */}
      <div style={{ padding: "14px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <a href="/dashboard" style={{ fontSize: "13px", color: "#06B6D4", textDecoration: "none", fontWeight: 500 }}>← Dashboard</a>
          <span style={{ color: "#334155" }}>|</span>
          <span style={{ fontSize: "13px", color: "#94A3B8" }}>{scan.company?.name}</span>
        </div>
        {hasPaid && (
          <button onClick={downloadPDF} disabled={pdfGenerating} style={{ padding: "8px 18px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", border: "none", cursor: pdfGenerating ? "wait" : "pointer", opacity: pdfGenerating ? 0.7 : 1 }}>
            {pdfGenerating ? "Generating..." : "📄 Download PDF"}
          </button>
        )}
      </div>

      {pdfError && (
        <div style={{ margin: "12px 24px 0", padding: "10px 16px", borderRadius: "8px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", fontSize: "12px", color: "#EF4444", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{pdfError}</span>
          <button onClick={() => setPdfError(null)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "14px" }}>✕</button>
        </div>
      )}

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "22px", fontWeight: 700, margin: "0 0 8px", letterSpacing: "-0.02em" }}>{scan.company?.name}</h1>
          <div style={{ fontSize: "12px", color: "#64748B", marginBottom: "14px" }}>
            {scan.company?.industry} · {scan.company?.size} · {new Date(scan.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </div>
          {/* Score + risk badges */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <div style={{ padding: "8px 16px", borderRadius: "10px", background: scoreColor + "10", border: `1px solid ${scoreColor}30` }}>
              <span style={{ fontSize: "20px", fontWeight: 700, color: scoreColor }}>{score}</span>
              <span style={{ fontSize: "12px", color: "#94A3B8", marginLeft: "4px" }}>/100 readiness</span>
            </div>
            {Object.entries(scan.riskDistribution || {}).map(([tier, count]) =>
              count > 0 && (
                <span key={tier} style={{ fontSize: "11px", padding: "5px 12px", borderRadius: "14px", fontWeight: 600, background: RISK_COLORS[tier] + "15", border: `1px solid ${RISK_COLORS[tier]}30`, color: RISK_COLORS[tier] }}>
                  {RISK_ICONS[tier]} {count} {RISK_LABELS[tier]}
                </span>
              )
            )}
          </div>
        </div>

        {/* Summary */}
        {scan.results?.overall_summary && (
          <div style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "24px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#06B6D4", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>Summary</div>
            <div style={{ fontSize: "13px", color: "#CBD5E1", lineHeight: 1.6 }}>{scan.results.overall_summary}</div>
          </div>
        )}

        {/* Systems */}
        <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px" }}>Systems ({systems.length})</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "28px" }}>
          {systems.map((sys, i) => {
            const exp = expandedSystem === i;
            const rc = RISK_COLORS[sys.risk_tier] || "#94A3B8";
            return (
              <div key={i} style={{ borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: `1px solid ${rc}25`, cursor: "pointer", transition: "border-color 0.2s, transform 0.15s" }} onMouseEnter={e => { e.currentTarget.style.borderColor = rc + "50"; e.currentTarget.style.transform = "translateY(-1px)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = rc + "25"; e.currentTarget.style.transform = "translateY(0)"; }} onClick={() => setExpandedSystem(exp ? null : i)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1 }}>
                    <span style={{ fontSize: "14px", fontWeight: 600 }}>{sys.name}</span>
                    <span style={{ fontSize: "10px", padding: "3px 10px", borderRadius: "12px", fontWeight: 600, background: rc + "15", color: rc }}>{RISK_ICONS[sys.risk_tier]} {RISK_LABELS[sys.risk_tier]}</span>
                  </div>
                  <span style={{ color: "#475569", fontSize: "14px", transform: exp ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▾</span>
                </div>
                {exp && (
                  <div style={{ padding: "0 18px 16px", borderTop: "1px solid rgba(255,255,255,0.04)" }} onClick={e => e.stopPropagation()}>
                    <p style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.6, margin: "14px 0 12px" }}>{sys.reasoning}</p>
                    {sys.estimated_effort && (
                      <div style={{ fontSize: "11px", color: "#64748B", marginBottom: "10px" }}>Effort: <strong style={{ color: sys.estimated_effort === "High" ? "#EF4444" : sys.estimated_effort === "Medium" ? "#F59E0B" : "#10B981" }}>{sys.estimated_effort}</strong> · {sys.deadline_relevance}</div>
                    )}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      {sys.key_obligations?.length > 0 && (
                        <div>
                          <div style={{ fontSize: "10px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", marginBottom: "5px" }}>Key Obligations</div>
                          {sys.key_obligations.map((o, j) => <div key={j} style={{ fontSize: "11px", color: "#CBD5E1", marginBottom: "3px" }}>• {o}</div>)}
                        </div>
                      )}
                      {sys.priority_actions?.length > 0 && (
                        <div>
                          <div style={{ fontSize: "10px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", marginBottom: "5px" }}>Priority Actions</div>
                          {sys.priority_actions.map((a, j) => <div key={j} style={{ fontSize: "11px", color: "#CBD5E1", marginBottom: "3px" }}>→ {a}</div>)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Top risks */}
        {scan.results?.top_3_risks?.length > 0 && (
          <div style={{ marginBottom: "28px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px" }}>Top Risks</div>
            {scan.results.top_3_risks.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: "10px", marginBottom: "8px", padding: "10px 14px", borderRadius: "8px", background: "rgba(220,38,38,0.04)", border: "1px solid rgba(220,38,38,0.1)" }}>
                <span style={{ fontSize: "12px", color: "#DC2626", fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                <span style={{ fontSize: "12px", color: "#CBD5E1", lineHeight: 1.5 }}>{r}</span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <a href="/scanner" style={{ padding: "10px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", textDecoration: "none" }}>Run New Scan →</a>
          <a href="/dashboard" style={{ padding: "10px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 500, color: "#94A3B8", border: "1px solid #1E293B", textDecoration: "none" }}>← Back to Dashboard</a>
        </div>
      </div>
    </div>
  );
}
