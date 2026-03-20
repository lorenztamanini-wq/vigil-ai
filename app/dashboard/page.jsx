"use client";
import { useUser, UserButton } from "@clerk/nextjs";
import { useState, useEffect, useMemo } from "react";

// ─── Design system tokens ───
const RISK_COLORS = {
  UNACCEPTABLE: "#DC2626", HIGH: "#D97706",
  LIMITED: "#2563EB", MINIMAL: "#059669",
};
const RISK_LABELS = {
  UNACCEPTABLE: "Unacceptable", HIGH: "High Risk",
  LIMITED: "Limited", MINIMAL: "Minimal",
};

function daysUntilDeadline() {
  return Math.max(0, Math.floor((new Date("2026-08-02") - new Date()) / (1000 * 60 * 60 * 24)));
}
function deadlineColor(days) {
  if (days <= 30) return "#DC2626";
  if (days <= 90) return "#D97706";
  return "#2563EB";
}
function deadlineLabel(days) {
  if (days <= 30) return "Critical";
  if (days <= 90) return "Urgent";
  return "On track";
}

// ─── SUB-COMPONENTS ───

function DashboardNav() {
  return (
    <nav style={{
      padding: "14px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(5,10,18,0.95)", backdropFilter: "blur(12px)",
    }}>
      <a href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
        <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>🛡</div>
        <span style={{ fontSize: "16px", fontWeight: 700, color: "#E2E8F0" }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
      </a>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <a href="/scanner" style={{ padding: "8px 18px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#fff", textDecoration: "none", background: "linear-gradient(135deg,#06B6D4,#6366F1)" }}>+ New Scan</a>
        <UserButton afterSignOutUrl="/" />
      </div>
    </nav>
  );
}

function IdentityStrip({ user, hasPaid, initials }) {
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : "Recently";
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", marginBottom: "32px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>{initials}</div>
        <div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#E2E8F0", letterSpacing: "-0.02em" }}>
            {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.emailAddresses?.[0]?.emailAddress || "Welcome"}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
            {user?.emailAddresses?.[0]?.emailAddress}{" · Member since "}{memberSince}
          </div>
        </div>
      </div>
      <div style={{
        padding: "8px 18px", borderRadius: "20px", fontSize: "12px", fontWeight: 600,
        background: hasPaid ? "rgba(16,185,129,0.1)" : "rgba(99,102,241,0.1)",
        border: `1px solid ${hasPaid ? "rgba(16,185,129,0.3)" : "rgba(99,102,241,0.3)"}`,
        color: hasPaid ? "#10B981" : "#6366F1",
      }}>
        {hasPaid ? "✓ Assessment Plan" : "Free Scan Plan"}
      </div>
    </div>
  );
}

function ComplianceSnapshot({ days, dColor, bestScore, totalHigh, totalScans }) {
  const metrics = [
    { value: days, label: "Days to deadline", sub: deadlineLabel(days), color: dColor, bg: dColor + "10", border: dColor + "30" },
    { value: bestScore || "—", label: "Best readiness score", sub: bestScore >= 70 ? "Good" : bestScore >= 40 ? "Needs work" : totalScans > 0 ? "Critical" : "No scans yet", color: bestScore >= 70 ? "#10B981" : bestScore >= 40 ? "#F59E0B" : "#EF4444", bg: "#0D142420", border: "#1E293B" },
    { value: totalHigh, label: "High-risk systems", sub: totalHigh > 0 ? "Require action" : totalScans > 0 ? "None found" : "Run a scan", color: totalHigh > 0 ? "#D97706" : "#059669", bg: "#0D142420", border: "#1E293B" },
    { value: totalScans, label: "Scans completed", sub: totalScans === 0 ? "Start now" : `${totalScans} scan${totalScans !== 1 ? "s" : ""}`, color: "#94A3B8", bg: "#0D142420", border: "#1E293B" },
  ];
  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px" }}>Compliance Overview</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px" }}>
        {metrics.map((m, i) => (
          <div key={i} style={{ padding: "18px 16px", borderRadius: "12px", background: i === 0 ? m.bg : "rgba(255,255,255,0.02)", border: `1px solid ${i === 0 ? m.border : "rgba(255,255,255,0.06)"}` }}>
            <div style={{ fontSize: "32px", fontWeight: 700, color: m.color, letterSpacing: "-0.03em", lineHeight: 1 }}>{m.value}</div>
            <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: "6px" }}>{m.label}</div>
            <div style={{ fontSize: "11px", color: m.color, marginTop: "2px", fontWeight: 500 }}>{m.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionItems({ items, latestScan }) {
  const LEVEL_STYLES = {
    red: { icon: "🔴", color: "#DC2626", bg: "rgba(220,38,38,0.06)" },
    amber: { icon: "🟠", color: "#D97706", bg: "rgba(217,119,6,0.06)" },
    blue: { icon: "🔵", color: "#2563EB", bg: "rgba(37,99,235,0.06)" },
  };
  if (!latestScan) return (
    <div style={{ padding: "28px 24px", borderRadius: "12px", marginBottom: "32px", border: "1px dashed rgba(255,255,255,0.08)", textAlign: "center" }}>
      <div style={{ fontSize: "28px", marginBottom: "10px" }}>🔍</div>
      <div style={{ fontSize: "14px", color: "#64748B", marginBottom: "16px" }}>Run your first scan to see personalised action items</div>
      <a href="/scanner" style={{ padding: "10px 24px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", color: "#fff", textDecoration: "none", fontSize: "13px", fontWeight: 600 }}>Start Free Scan →</a>
    </div>
  );
  if (items.length === 0) return (
    <div style={{ padding: "20px 24px", borderRadius: "12px", marginBottom: "32px", background: "rgba(5,150,105,0.06)", border: "1px solid rgba(5,150,105,0.2)" }}>
      <div style={{ fontSize: "13px", fontWeight: 600, color: "#10B981" }}>✓ No critical actions outstanding from your latest scan</div>
    </div>
  );
  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px", display: "flex", justifyContent: "space-between" }}>
        <span>Action Items — from your latest scan</span>
        <a href={`/dashboard/scan/${latestScan.id}`} style={{ color: "#06B6D4", textDecoration: "none", fontSize: "11px" }}>View full results →</a>
      </div>
      <div style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
        {items.map((item, i) => {
          const st = LEVEL_STYLES[item.level];
          return (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "13px 18px", borderBottom: i < items.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", background: st.bg }}>
              <span style={{ fontSize: "10px", flexShrink: 0, marginTop: "3px" }}>{st.icon}</span>
              <div style={{ fontSize: "12px", color: "#CBD5E1", lineHeight: 1.5 }}>{item.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DocumentVault({ scans, hasPaid }) {
  const docs = scans.filter(s => s.results && hasPaid).slice().reverse();
  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px" }}>Document Vault</div>
      {!hasPaid ? (
        <div style={{ padding: "24px", borderRadius: "12px", textAlign: "center", background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.12)" }}>
          <div style={{ fontSize: "24px", marginBottom: "8px" }}>📄</div>
          <div style={{ fontSize: "13px", color: "#94A3B8", marginBottom: "14px" }}>PDF reports are included in the Assessment plan</div>
          <a href="/scanner" style={{ padding: "9px 22px", borderRadius: "8px", background: "linear-gradient(135deg,#8B5CF6,#6366F1)", color: "#fff", textDecoration: "none", fontSize: "12px", fontWeight: 600 }}>Upgrade to Assessment — €199 →</a>
        </div>
      ) : docs.length === 0 ? (
        <div style={{ padding: "24px", borderRadius: "12px", textAlign: "center", border: "1px dashed rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: "13px", color: "#64748B" }}>Run a scan and download your PDF report — it will appear here</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "10px" }}>
          {docs.map((scan, i) => (
            <div key={i} style={{ padding: "16px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", transition: "border-color 0.2s, transform 0.15s" }} onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(-1px)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <div style={{ fontSize: "28px", marginBottom: "10px" }}>📑</div>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "#E2E8F0", marginBottom: "3px" }}>{scan.company?.name}</div>
              <div style={{ fontSize: "10px", color: "#64748B", marginBottom: "12px" }}>
                {new Date(scan.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}{" · Score: "}{scan.score}
              </div>
              <a href={`/dashboard/scan/${scan.id}`} style={{ fontSize: "11px", color: "#06B6D4", textDecoration: "none", fontWeight: 600 }}>View & Download PDF →</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ScanHistory({ scans }) {
  const sorted = scans.slice().reverse();
  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Scan History</span>
        <a href="/scanner" style={{ color: "#06B6D4", textDecoration: "none", fontSize: "11px", fontWeight: 600 }}>+ New Scan</a>
      </div>
      {sorted.length === 0 ? (
        <div style={{ padding: "32px 24px", textAlign: "center", borderRadius: "12px", border: "1px dashed rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: "13px", color: "#64748B" }}>No scans yet</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {sorted.map((scan) => (
            <a key={scan.id} href={`/dashboard/scan/${scan.id}`} style={{ padding: "14px 18px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", textDecoration: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", transition: "border-color 0.2s, transform 0.15s, box-shadow 0.2s" }} onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0" }}>{scan.company?.name}</div>
                <div style={{ fontSize: "11px", color: "#64748B", marginTop: "2px" }}>
                  {new Date(scan.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}{" · "}{scan.systemCount} system{scan.systemCount !== 1 ? "s" : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                {Object.entries(scan.riskDistribution || {}).map(([tier, count]) =>
                  count > 0 && (
                    <span key={tier} style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "10px", fontWeight: 600, background: RISK_COLORS[tier] + "15", color: RISK_COLORS[tier] }}>
                      {count} {RISK_LABELS[tier]}
                    </span>
                  )
                )}
                <span style={{ fontSize: "12px", fontWeight: 600, color: scan.score >= 70 ? "#10B981" : scan.score >= 40 ? "#F59E0B" : "#EF4444" }}>{scan.score}/100</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function AccountStrip({ user, hasPaid }) {
  return (
    <div style={{ padding: "20px 24px", borderRadius: "12px", marginBottom: "32px", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <div style={{ fontSize: "12px", color: "#94A3B8" }}>{user?.emailAddresses?.[0]?.emailAddress}</div>
          <div style={{ fontSize: "11px", color: "#64748B", marginTop: "2px" }}>{hasPaid ? "Assessment plan · Full access" : "Free plan · 3 systems per scan"}</div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {!hasPaid && (
            <a href="/scanner" style={{ padding: "7px 16px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", color: "#fff", textDecoration: "none", fontSize: "12px", fontWeight: 600 }}>Upgrade — €199</a>
          )}
          <a href="/account" style={{ fontSize: "12px", color: "#64748B", textDecoration: "none" }}>Account settings</a>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN DASHBOARD ───

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch("/api/user-data")
      .then(r => r.json())
      .then(data => { setUserData(data); setLoading(false); })
      .catch(() => { setUserData({ scans: [], hasPaid: false, scanCount: 0 }); setLoading(false); });
  }, [isLoaded, user]);

  const scans = userData?.scans || [];
  const hasPaid = userData?.hasPaid || false;
  const latestScan = scans.length > 0 ? scans[scans.length - 1] : null;
  const bestScore = scans.length > 0 ? Math.max(...scans.map(s => s.score || 0)) : 0;
  const totalHigh = scans.reduce((acc, s) => acc + (s.riskDistribution?.HIGH || 0) + (s.riskDistribution?.UNACCEPTABLE || 0), 0);
  const days = daysUntilDeadline();
  const dColor = deadlineColor(days);

  const actionItems = useMemo(() => {
    if (!latestScan?.results?.systems) return [];
    const items = [];
    latestScan.results.systems.forEach(sys => {
      if (sys.risk_tier === "UNACCEPTABLE") {
        items.push({ level: "red", text: `${sys.name} is PROHIBITED under Art. 5 — document cessation plan immediately` });
      } else if (sys.risk_tier === "HIGH") {
        items.push({ level: "amber", text: `${sys.name} requires Annex IV technical documentation before Aug 2, 2026` });
      }
      if (sys.annex_iv_required && sys.risk_tier === "HIGH") {
        items.push({ level: "amber", text: `${sys.name} — conformity assessment not yet started` });
      }
    });
    if (latestScan.results.top_3_risks) {
      latestScan.results.top_3_risks.forEach(r => {
        items.push({ level: "blue", text: r });
      });
    }
    return items;
  }, [latestScan]);

  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || "?";

  if (!isLoaded || loading) return (
    <div style={{ minHeight: "100vh", background: "#050A12", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, rgba(255,255,255,0.02) 25%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.02) 75%);
          background-size: 400px 100%;
          animation: shimmer 1.8s ease-in-out infinite;
          border-radius: 8px;
        }
      `}</style>
      <div style={{ padding: "14px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="shimmer" style={{ width: "120px", height: "30px" }} />
        <div style={{ display: "flex", gap: "12px" }}>
          <div className="shimmer" style={{ width: "100px", height: "34px", borderRadius: "8px" }} />
          <div className="shimmer" style={{ width: "32px", height: "32px", borderRadius: "50%" }} />
        </div>
      </div>
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "32px" }}>
          <div className="shimmer" style={{ width: "52px", height: "52px", borderRadius: "50%" }} />
          <div>
            <div className="shimmer" style={{ width: "180px", height: "20px", marginBottom: "8px" }} />
            <div className="shimmer" style={{ width: "240px", height: "14px" }} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px", marginBottom: "32px" }}>
          {[1,2,3,4].map(i => <div key={i} className="shimmer" style={{ height: "100px", borderRadius: "12px" }} />)}
        </div>
        <div className="shimmer" style={{ height: "120px", borderRadius: "12px", marginBottom: "32px" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: "60px", borderRadius: "10px" }} />)}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#050A12", fontFamily: "'DM Sans',sans-serif", color: "#E2E8F0" }}>
      <DashboardNav />
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px 24px" }}>
        <IdentityStrip user={user} hasPaid={hasPaid} initials={initials} />
        <ComplianceSnapshot days={days} dColor={dColor} bestScore={bestScore} totalHigh={totalHigh} totalScans={scans.length} />
        <ActionItems items={actionItems} latestScan={latestScan} />
        <DocumentVault scans={scans} hasPaid={hasPaid} />
        <ScanHistory scans={scans} />
        <AccountStrip user={user} hasPaid={hasPaid} />
      </div>
    </div>
  );
}
