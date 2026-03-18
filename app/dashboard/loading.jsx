export default function DashboardLoading() {
  const pulse = {
    background: "linear-gradient(90deg, #0D1424 25%, #1E293B 50%, #0D1424 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite",
    borderRadius: "8px",
  };
  return (
    <div style={{ minHeight: "100vh", background: "#050A12", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      {/* Nav skeleton */}
      <div style={{ padding: "14px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ ...pulse, width: "100px", height: "24px" }} />
        <div style={{ display: "flex", gap: "12px" }}>
          <div style={{ ...pulse, width: "80px", height: "32px", borderRadius: "8px" }} />
          <div style={{ ...pulse, width: "32px", height: "32px", borderRadius: "50%" }} />
        </div>
      </div>
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px 24px" }}>
        {/* Identity strip skeleton */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
          <div style={{ ...pulse, width: "52px", height: "52px", borderRadius: "50%" }} />
          <div>
            <div style={{ ...pulse, width: "160px", height: "18px", marginBottom: "8px" }} />
            <div style={{ ...pulse, width: "120px", height: "12px" }} />
          </div>
        </div>
        {/* Metric cards skeleton */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "12px", marginBottom: "32px" }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ ...pulse, height: "88px", borderRadius: "12px" }} />
          ))}
        </div>
        {/* Action items skeleton */}
        <div style={{ ...pulse, height: "120px", borderRadius: "12px", marginBottom: "32px" }} />
        {/* Scan history skeleton */}
        {[1, 2, 3].map(i => (
          <div key={i} style={{ ...pulse, height: "64px", borderRadius: "10px", marginBottom: "10px" }} />
        ))}
      </div>
    </div>
  );
}
