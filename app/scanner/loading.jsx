export default function ScannerLoading() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#080E1A",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "16px",
    }}>
      <div style={{
        width: "40px", height: "40px",
        borderRadius: "10px",
        background: "linear-gradient(135deg, #06B6D4, #6366F1)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "20px",
      }}>🛡</div>
      <div style={{
        width: "200px", height: "4px",
        borderRadius: "2px",
        background: "#1E293B",
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          background: "linear-gradient(90deg, #06B6D4, #6366F1)",
          animation: "load 1.4s ease infinite",
          borderRadius: "2px",
        }} />
      </div>
      <style>{`
        @keyframes load {
          0% { width: 0%; margin-left: 0; }
          50% { width: 70%; margin-left: 15%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
