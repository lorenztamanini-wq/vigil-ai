"use client";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div style={{
      minHeight: "100vh", background: "#050A12",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "24px",
    }}>
      <SignUp
        appearance={{
          variables: {
            colorBackground: "#111827",
            colorInputBackground: "#1E293B",
            colorText: "#F1F5F9",
            colorTextSecondary: "#CBD5E1",
            colorPrimary: "#06B6D4",
            colorInputText: "#F1F5F9",
            colorNeutral: "#94A3B8",
            borderRadius: "10px",
            fontFamily: "DM Sans, sans-serif",
          },
          elements: {
            card: { background: "#111827", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" },
            headerTitle: { color: "#F1F5F9", fontWeight: 700 },
            headerSubtitle: { color: "#CBD5E1" },
            socialButtonsBlockButton: { background: "#1E293B", border: "1px solid rgba(255,255,255,0.1)", color: "#E2E8F0" },
            socialButtonsBlockButtonText: { color: "#E2E8F0" },
            dividerLine: { background: "rgba(255,255,255,0.1)" },
            dividerText: { color: "#64748B" },
            formFieldLabel: { color: "#CBD5E1" },
            formFieldInput: { background: "#1E293B", border: "1px solid rgba(255,255,255,0.12)", color: "#F1F5F9" },
            formButtonPrimary: { background: "linear-gradient(135deg, #06B6D4, #6366F1)", border: "none", fontWeight: 600 },
            footerActionText: { color: "#94A3B8" },
            footerActionLink: { color: "#06B6D4", fontWeight: 600 },
          },
        }}
      />
    </div>
  );
}
