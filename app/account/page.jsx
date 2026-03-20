"use client";
import { useUser, UserButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";

export default function AccountPage() {
  const { user, isLoaded } = useUser();
  const [hasPaid, setHasPaid] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch("/api/user-data")
      .then(r => r.json())
      .then(data => {
        setHasPaid(data.hasPaid || false);
        setScanCount(data.scanCount || 0);
      })
      .catch(() => {});
  }, [isLoaded, user]);

  if (!isLoaded) return (
    <div style={{ minHeight: "100vh", background: "#050A12", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: "13px", color: "#64748B", fontFamily: "'DM Sans',sans-serif" }}>Loading account...</div>
    </div>
  );

  const B = "'DM Sans', -apple-system, sans-serif";

  return (
    <div style={{ minHeight: "100vh", background: "#050A12", fontFamily: B, color: "#E2E8F0" }}>
      {/* NAV */}
      <div style={{ padding: "14px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <a href="/dashboard" style={{ fontSize: "13px", color: "#64748B", textDecoration: "none" }}>← Dashboard</a>
        <UserButton afterSignOutUrl="/" />
      </div>

      <div style={{ maxWidth: "700px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: 700, marginBottom: "24px", letterSpacing: "-0.02em" }}>Account</h1>

        {/* Plan status */}
        <div style={{ padding: "20px 24px", borderRadius: "12px", marginBottom: "24px", background: hasPaid ? "rgba(16,185,129,0.06)" : "rgba(99,102,241,0.06)", border: `1px solid ${hasPaid ? "rgba(16,185,129,0.2)" : "rgba(99,102,241,0.15)"}` }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>Current Plan</div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: hasPaid ? "#10B981" : "#6366F1" }}>
            {hasPaid ? "✓ Assessment" : "Free Scan"}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "4px" }}>
            {hasPaid
              ? "Full PDF reports and Annex IV deep dives unlocked"
              : "Upgrade to unlock PDF reports and Annex IV deep dives for €199"}
          </div>
          {!hasPaid && (
            <a href="/scanner" style={{ display: "inline-block", marginTop: "12px", padding: "8px 20px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, color: "#fff", textDecoration: "none", background: "linear-gradient(135deg,#06B6D4,#6366F1)" }}>
              Upgrade to Assessment →
            </a>
          )}
        </div>

        {/* Stats */}
        <div style={{ padding: "20px 24px", borderRadius: "12px", background: "#0D1424", border: "1px solid #1E293B", marginBottom: "24px" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>Usage</div>
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "#E2E8F0" }}>{scanCount}</div>
              <div style={{ fontSize: "11px", color: "#64748B" }}>Scans completed</div>
            </div>
            <div>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "#E2E8F0" }}>{user?.emailAddresses?.[0]?.emailAddress || "—"}</div>
              <div style={{ fontSize: "11px", color: "#64748B" }}>Email</div>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <a href="/dashboard" style={{ padding: "10px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 500, color: "#94A3B8", border: "1px solid #1E293B", textDecoration: "none" }}>
            ← Dashboard
          </a>
          <a href="/scanner" style={{ padding: "10px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)", textDecoration: "none" }}>
            New Scan →
          </a>
        </div>
      </div>
    </div>
  );
}
