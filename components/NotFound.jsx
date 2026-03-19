"use client";
import { useState, useEffect } from "react";

export default function NotFound() {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const S = "'Instrument Serif', Georgia, serif";
  const B = "'DM Sans', -apple-system, sans-serif";

  return (
    <div style={{
      minHeight: "100vh", background: "#050A12", color: "#E2E8F0", fontFamily: B,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      textAlign: "center", padding: "40px 24px", position: "relative", overflow: "hidden",
    }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes gradient-shift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .n4-link { transition: all 0.25s ease; cursor: pointer; text-decoration: none; display: inline-block; }
        .n4-link:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(99,102,241,0.35) !important; }
        .n4-link:focus-visible { outline: 2px solid #06B6D4; outline-offset: 2px; }
        .n4-secondary:hover { border-color: rgba(99,102,241,0.3) !important; color: #E2E8F0 !important; }
      `}</style>

      {/* Ambient background glow that follows mouse */}
      <div style={{
        position: "absolute", width: "600px", height: "600px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
        left: `${mousePos.x}%`, top: `${mousePos.y}%`,
        transform: "translate(-50%, -50%)", pointerEvents: "none",
        transition: "left 0.8s ease, top 0.8s ease",
      }} />

      {/* Grid background */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.02) 1px, transparent 1px)",
        backgroundSize: "60px 60px", pointerEvents: "none",
      }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, animation: "fadeUp 0.6s ease forwards", maxWidth: "520px" }}>

        {/* Floating shield */}
        <div style={{ animation: "float 4s ease-in-out infinite", marginBottom: "28px" }}>
          <div style={{
            width: "72px", height: "72px", borderRadius: "20px", margin: "0 auto",
            background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(99,102,241,0.1))",
            border: "1px solid rgba(99,102,241,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "36px",
          }}>
            🛡
          </div>
        </div>

        {/* 404 number */}
        <div style={{
          fontFamily: S, fontSize: "clamp(80px, 15vw, 120px)", fontWeight: 400,
          lineHeight: 1, letterSpacing: "-0.04em", marginBottom: "8px",
          background: "linear-gradient(135deg, #06B6D4, #6366F1, #8B5CF6)",
          backgroundSize: "200% 200%", animation: "gradient-shift 4s ease infinite",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          404
        </div>

        {/* Heading */}
        <h1 style={{
          fontFamily: S, fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 400,
          letterSpacing: "-0.02em", lineHeight: 1.3, marginBottom: "14px",
        }}>
          This page doesn't exist
        </h1>

        {/* Subtext */}
        <p style={{
          fontSize: "15px", color: "#94A3B8", lineHeight: 1.65, marginBottom: "36px",
          maxWidth: "400px", margin: "0 auto 36px", fontWeight: 300,
        }}>
          The page you're looking for may have been moved or removed.
          Let's get you back on track.
        </p>

        {/* CTA buttons */}
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="/" className="n4-link" style={{
            padding: "14px 32px", borderRadius: "10px", fontSize: "15px", fontWeight: 600,
            color: "#fff", background: "linear-gradient(135deg,#06B6D4,#6366F1)",
            boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
          }}>
            ← Back to Home
          </a>
          <a href="/scanner" className="n4-link n4-secondary" style={{
            padding: "14px 32px", borderRadius: "10px", fontSize: "15px", fontWeight: 500,
            color: "#94A3B8", background: "transparent",
            border: "1px solid rgba(255,255,255,0.1)",
          }}>
            Run a Free Scan
          </a>
        </div>

        {/* Help text */}
        <p style={{ fontSize: "12px", color: "#475569", marginTop: "40px", lineHeight: 1.5 }}>
          If you think this is a mistake,{" "}
          <a href="mailto:support@vigilaiact.com" style={{ color: "#06B6D4", textDecoration: "none" }}>
            let us know
          </a>.
        </p>
      </div>

      {/* Footer bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        padding: "20px 24px", borderTop: "1px solid #ffffff06",
        display: "flex", justifyContent: "center", alignItems: "center", gap: "10px",
      }}>
        <div style={{
          width: "20px", height: "20px", borderRadius: "5px",
          background: "linear-gradient(135deg,#06B6D4,#6366F1)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px",
        }}>🛡</div>
        <span style={{ fontSize: "13px", fontWeight: 700 }}>VIGIL <span style={{ color: "#06B6D4" }}>AI</span></span>
      </div>
    </div>
  );
}
