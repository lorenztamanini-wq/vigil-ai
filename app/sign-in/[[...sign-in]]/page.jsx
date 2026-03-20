"use client";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#050A12",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ marginBottom: "32px", textAlign: "center" }}>
        <div style={{
          width: "44px", height: "44px", borderRadius: "12px",
          background: "linear-gradient(135deg, #06B6D4, #6366F1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "22px", margin: "0 auto 14px",
        }}>🛡</div>
        <div style={{ fontSize: "22px", fontWeight: 700, color: "#E2E8F0", letterSpacing: "-0.02em" }}>
          VIGIL <span style={{ color: "#06B6D4" }}>AI</span>
        </div>
        <div style={{ fontSize: "13px", color: "#64748B", marginTop: "4px" }}>
          EU AI Act Compliance Scanner
        </div>
      </div>

      <SignIn
        appearance={{
          variables: {
            colorBackground: "#0D1424",
            colorInputBackground: "#0B1222",
            colorText: "#F1F5F9",
            colorTextSecondary: "#CBD5E1",
            colorPrimary: "#06B6D4",
            colorInputText: "#F1F5F9",
            colorNeutral: "#94A3B8",
            borderRadius: "10px",
            fontFamily: "DM Sans, sans-serif",
          },
          elements: {
            card: { background: "#0D1424", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" },
            headerTitle: { color: "#F1F5F9", fontWeight: 700 },
            headerSubtitle: { color: "#CBD5E1" },
            socialButtonsBlockButton: { background: "#0B1222", border: "1px solid rgba(255,255,255,0.1)", color: "#E2E8F0" },
            socialButtonsBlockButtonText: { color: "#E2E8F0" },
            dividerLine: { background: "rgba(255,255,255,0.1)" },
            dividerText: { color: "#64748B" },
            formFieldLabel: { color: "#CBD5E1" },
            formFieldInput: { background: "#1E293B", border: "1px solid rgba(255,255,255,0.12)", color: "#F1F5F9" },
            formButtonPrimary: { background: "linear-gradient(135deg, #06B6D4, #6366F1)", border: "none", fontWeight: 600 },
            footerActionText: { color: "#94A3B8" },
            footerActionLink: { color: "#06B6D4", fontWeight: 600 },
            formFieldInputShowPasswordButton: { color: "#94A3B8" },
          },
        }}
      />

      <div style={{ marginTop: "20px", fontSize: "12px", color: "#475569", textAlign: "center", maxWidth: "320px", lineHeight: 1.5 }}>
        Free scan available without an account. <a href="/scanner" style={{ color: "#06B6D4", textDecoration: "underline" }}>Start scanning</a> — sign in to save your results.
      </div>

      <a href="/" style={{ marginTop: "16px", fontSize: "13px", color: "#64748B", textDecoration: "none" }}>
        ← Back to Home
      </a>
    </div>
  );
}
