"use client";
import { useState, useEffect, useRef, useCallback, Component } from "react";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";

// ─── ERROR BOUNDARY ───
class ScannerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err, info) {
    console.error("[Scanner] Uncaught error:", err, info?.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", background: "#050A12", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
          <div style={{ textAlign: "center", maxWidth: "420px" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
            <h2 style={{ color: "#E2E8F0", fontFamily: "'DM Sans', sans-serif", fontSize: "20px", marginBottom: "8px" }}>Something went wrong</h2>
            <p style={{ color: "#94A3B8", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", lineHeight: 1.6, marginBottom: "24px" }}>
              The scanner encountered an unexpected error. Your data has not been lost — please reload the page to try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{ background: "#06B6D4", color: "#fff", border: "none", borderRadius: "8px", padding: "12px 24px", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── ANALYTICS MODULE (Provider-Agnostic) ───
// Mirrors the landing page Analytics module — wire up your provider in _send()
const Analytics = {
  _queue: [],
  _ready: false,
  _consented: false,
  _sessionStart: Date.now(),
  _stepTimers: {},
  init() {
    // Check for consent cookie set by cookie banner
    this._consented = typeof document !== "undefined" && document.cookie.split(";").some(c => c.trim() === "vigil_consent=true");
    this._ready = true;
    if (this._consented) {
      this._queue.forEach(e => this._send(e));
    }
    this._queue = [];
  },
  updateConsent(consented) {
    this._consented = consented;
    if (consented && typeof document !== "undefined") {
      document.cookie = "vigil_consent=true;max-age=31536000;path=/;SameSite=Lax;Secure";
    }
  },
  track(event, props = {}) {
    const payload = {
      event,
      props: {
        ...props,
        timestamp: Date.now(),
        session_duration_s: Math.round((Date.now() - this._sessionStart) / 1000),
        page: "scanner",
      },
    };
    if (this._ready && this._consented) this._send(payload);
    else if (!this._ready) this._queue.push(payload);
    // If ready but not consented, silently drop the event
  },
  startTimer(key) { this._stepTimers[key] = Date.now(); },
  getElapsed(key) {
    if (!this._stepTimers[key]) return 0;
    return Math.round((Date.now() - this._stepTimers[key]) / 1000);
  },
  _send(payload) {
    if (typeof window !== "undefined" && window.plausible) {
      window.plausible(payload.event, { props: payload.props });
    }
    if (typeof window !== "undefined" && window.__VIGIL_DEBUG) {
      console.log("[VIGIL Scanner Analytics]", payload.event, payload.props);
    }
  },
};

// Analytics.init() is called inside the VigilAI component's useEffect to avoid SSR issues

// ─── CONSTANTS ───
const RISK_TIERS = {
  UNACCEPTABLE: { label: "Unacceptable", color: "#DC2626", bg: "#FEE2E2", icon: "⛔", desc: "Prohibited under the EU AI Act", order: 0 },
  HIGH: { label: "High Risk", color: "#D97706", bg: "#FEF3C7", icon: "🔴", desc: "Requires conformity assessment & full documentation", order: 1 },
  LIMITED: { label: "Limited Risk", color: "#2563EB", bg: "#DBEAFE", icon: "🟡", desc: "Transparency obligations apply", order: 2 },
  MINIMAL: { label: "Minimal Risk", color: "#059669", bg: "#D1FAE5", icon: "🟢", desc: "Voluntary codes of practice", order: 3 },
};

const COMMON_AI_SYSTEMS = [
  { name: "ChatGPT / LLM Assistants", category: "Generative AI", desc: "Customer support, content generation, internal Q&A" },
  { name: "AI-Powered Recruitment Tool", category: "HR / Employment", desc: "CV screening, candidate ranking, interview scheduling" },
  { name: "Credit Scoring / Lending AI", category: "Financial Services", desc: "Automated credit decisions, risk assessment" },
  { name: "AI Chatbot (Customer-Facing)", category: "Customer Service", desc: "Automated customer interactions via chat" },
  { name: "Predictive Analytics / BI", category: "Business Intelligence", desc: "Forecasting, demand planning, trend analysis" },
  { name: "AI Content Moderation", category: "Content & Safety", desc: "Automated content filtering and moderation" },
  { name: "Fraud Detection System", category: "Financial Services", desc: "Transaction monitoring, anomaly detection" },
  { name: "AI-Powered Marketing / Ads", category: "Marketing", desc: "Ad targeting, personalization, recommendation engines" },
  { name: "Document Processing / OCR", category: "Operations", desc: "Invoice processing, contract analysis, data extraction" },
  { name: "Biometric Identification", category: "Security", desc: "Facial recognition, fingerprint, voice authentication" },
  { name: "Medical Diagnosis AI", category: "Healthcare", desc: "Diagnostic support, imaging analysis, treatment suggestions" },
  { name: "Autonomous Vehicle Systems", category: "Transportation", desc: "Self-driving, ADAS, route optimization" },
  { name: "AI in Education / Grading", category: "Education", desc: "Automated grading, learning path personalization" },
  { name: "Employee Monitoring AI", category: "HR / Workplace", desc: "Productivity tracking, sentiment analysis, behavior monitoring" },
  { name: "Supply Chain Optimization", category: "Operations", desc: "Inventory management, logistics, demand forecasting" },
];

const INDUSTRIES = ["Financial Services & Banking","Healthcare & Life Sciences","Technology & SaaS","Manufacturing & Industrial","Retail & E-Commerce","Professional Services","Education & EdTech","Energy & Utilities","Transportation & Logistics","Media & Entertainment","Real Estate & PropTech","Government & Public Sector","Other"];
const COMPANY_SIZES = ["1–49 employees","50–249 employees","250–999 employees","1,000–4,999 employees","5,000+ employees"];

// ── CHANGE v7: Discovery tier system limit ──
const DISCOVERY_SYSTEM_LIMIT = 3;

const ANNEX_IV_QUESTIONS = [
  { id: "description", label: "System Description", question: "Provide a detailed description of this AI system, including its intended purpose, the persons or groups it affects, and the context of use.", placeholder: "e.g. ML model that scores job applicants based on CV data and interview transcripts, used by HR team for initial screening of candidates in the EU...", required: true },
  { id: "developer", label: "Developer / Provider", question: "Who developed this system? Is it built in-house, from an open-source model, or provided by a third-party vendor?", placeholder: "e.g. Vendor: HireLogic Inc. (US-based), accessed via API. Model based on proprietary NLP architecture...", required: true },
  { id: "training_data", label: "Training Data", question: "What data was used to train, validate, and test this system? Describe data sources, volume, demographics, and any known biases or limitations.", placeholder: "e.g. Trained on 500K anonymized CVs from EU/US markets, validated against 50K historical hiring outcomes. Known underrepresentation of candidates over 55...", required: true },
  { id: "technical_arch", label: "Technical Architecture", question: "Describe the model type, algorithms used, key design choices, and how the system processes inputs to produce outputs.", placeholder: "e.g. Ensemble of gradient-boosted trees and transformer-based NLP. Inputs: structured CV fields + free-text analysis. Output: 0-100 suitability score...", required: false },
  { id: "performance_metrics", label: "Performance & Accuracy", question: "What metrics have been used to evaluate this system's accuracy, precision, recall, or other relevant performance measures? Include known error rates.", placeholder: "e.g. Precision: 82%, Recall: 78%. False positive rate for gender: <2%. Annual recalibration performed...", required: true },
  { id: "human_oversight", label: "Human Oversight Measures", question: "How do humans supervise this system? Can a human override, intervene, or halt the system's decisions? Who is responsible?", placeholder: "e.g. All AI-generated scores are reviewed by a senior recruiter before any candidate is rejected. HR Manager can override any score. System can be paused by IT...", required: true },
  { id: "risk_measures", label: "Risk Mitigation Measures", question: "What measures are in place to identify and mitigate risks such as bias, discrimination, errors, or safety concerns?", placeholder: "e.g. Quarterly bias audits across gender, age, ethnicity. Fairness constraint enforced: max 5% score deviation between demographic groups...", required: true },
  { id: "logging", label: "Logging & Monitoring", question: "Does the system automatically log its decisions and inputs? How long are logs retained? Is there real-time monitoring for drift or degradation?", placeholder: "e.g. All inputs, outputs, and confidence scores logged to internal DB. 5-year retention. Weekly automated drift detection on score distributions...", required: false },
  { id: "data_governance", label: "Data Governance", question: "How is personal data handled? What GDPR measures are in place? How is data minimization and purpose limitation enforced?", placeholder: "e.g. All candidate data processed under GDPR Art. 6(1)(b). Data minimization: only job-relevant fields used. Automatic deletion after 12 months...", required: true },
  { id: "cybersecurity", label: "Cybersecurity & Robustness", question: "What measures protect this system against attacks, manipulation, or adversarial inputs? How is resilience tested?", placeholder: "e.g. Input validation, rate limiting, adversarial testing performed annually. Model hosted in SOC 2 Type II certified environment...", required: false },
];

// ─── PDF LIBRARY (dynamic load) ───
function loadHtml2Pdf() {
  return new Promise((resolve, reject) => {
    if (window.html2pdf) return resolve(window.html2pdf);
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.onload = () => resolve(window.html2pdf);
    script.onerror = () => reject(new Error("Failed to load PDF library"));
    document.head.appendChild(script);
  });
}

// ─── PADDLE INTEGRATION ───
import { initializePaddle } from "@paddle/paddle-js";

const PADDLE_CLIENT_TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "";
const PADDLE_PRICE_ID = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID || "";
const PADDLE_ENV = process.env.NEXT_PUBLIC_PADDLE_ENV || "sandbox";

let paddleInstance = null;
// Global event handler — set by the React component, called by Paddle SDK
let _paddleEventHandler = null;

async function loadPaddle() {
  if (paddleInstance) return paddleInstance;
  console.log("[paddle] Initializing...", { env: PADDLE_ENV, tokenPrefix: PADDLE_CLIENT_TOKEN?.slice(0, 10) });
  try {
    paddleInstance = await initializePaddle({
      environment: PADDLE_ENV === "production" ? "production" : "sandbox",
      token: PADDLE_CLIENT_TOKEN,
      eventCallback: (event) => {
        console.log("[paddle] Global event:", event.name || event.type || JSON.stringify(event).slice(0, 100));
        if (_paddleEventHandler) _paddleEventHandler(event);
      },
    });
    console.log("[paddle] Initialized:", !!paddleInstance, paddleInstance);
  } catch (e) {
    console.error("[paddle] Init failed:", e);
    throw e;
  }
  return paddleInstance;
}

// ─── HELPERS ───
const API_TIMEOUT_MS = 120000;

function fetchWithTimeout(url, options, timeoutMs = API_TIMEOUT_MS) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

// safeParseJSON removed — parsing now handled server-side in /api/classify and /api/deep-dive

function apiErrorMessage(err) {
  if (err?.message === "TIMEOUT") return "The analysis is taking longer than expected. This can happen with many systems — please try again.";
  if (err?.message === "Failed to fetch" || err?.name === "TypeError") return "Network error — please check your internet connection and try again.";
  if (err?.status === 429) return "Too many requests — please wait a moment and try again.";
  if (err?.status >= 500) return "The AI service is temporarily unavailable. Please try again in a minute.";
  return "Something went wrong. Please try again.";
}

// ─── API CALLS (via server proxy — API key never exposed to client) ───
async function classifyWithAI(systems, companyInfo) {
  const r = await fetchWithTimeout("/api/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systems: systems.map(s => ({
        name: s.name,
        category: s.category,
        desc: s.desc,
        purpose: s.purpose || s.desc || "",
        affectsRights: s.affectsRights || false,
        autonomousDecisions: s.autonomousDecisions || false,
        usesPersonalData: s.usesPersonalData || false,
        euDeployed: s.euDeployed !== false,
        sector: s.sector || "",
        provider: s.provider || "",
        dataSources: s.dataSources || "",
        outputType: s.outputType || "",
        scaleOfImpact: s.scaleOfImpact || "",
        safeguards: s.safeguards || [],
      })),
      companyInfo: {
        name: companyInfo.name,
        industry: companyInfo.industry,
        size: companyInfo.size,
        euPresence: companyInfo.euPresence,
      },
    }),
  });

  if (!r.ok) {
    const errBody = await r.json().catch(() => ({}));
    const err = new Error(errBody.error || `API ${r.status}`);
    err.status = r.status;
    throw err;
  }

  const result = await r.json();
  if (!result.systems || !Array.isArray(result.systems) || result.systems.length === 0) {
    throw new Error("The AI response was incomplete — no system classifications found. Please try again.");
  }
  result.overall_readiness_score = result.overall_readiness_score ?? 0;
  result.overall_summary = result.overall_summary || "Analysis complete. Review individual system classifications below.";
  result.top_3_risks = result.top_3_risks || [];
  result.recommended_first_steps = result.recommended_first_steps || [];
  result.systems = result.systems.map(sys => ({
    ...sys,
    risk_tier: RISK_TIERS[sys.risk_tier] ? sys.risk_tier : (console.warn("[Scanner] Unknown risk tier:", sys.risk_tier, "for system:", sys.name), "MINIMAL"),
    reasoning: sys.reasoning || "Classification based on system profile.",
    key_obligations: sys.key_obligations || [],
    priority_actions: sys.priority_actions || [],
    estimated_effort: sys.estimated_effort || "Medium",
    deadline_relevance: sys.deadline_relevance || "Review recommended before August 2026.",
  }));
  return result;
}

async function generateDeepDive(system, answers, companyInfo) {
  const r = await fetchWithTimeout("/api/deep-dive", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system: {
        name: system.name,
        risk_tier: system.risk_tier,
        reasoning: system.reasoning,
      },
      answers,
      companyInfo: {
        name: companyInfo.name,
        industry: companyInfo.industry,
        size: companyInfo.size,
      },
    }),
  }, 120000); // 2 minute client timeout

  if (!r.ok) {
    const errBody = await r.json().catch(() => ({}));
    const err = new Error(errBody.error || `API ${r.status}`);
    err.status = r.status;
    throw err;
  }

  const result = await r.json();

  // Check if the result is an error object
  if (result.error) {
    throw new Error(result.error);
  }

  result.compliance_score = result.compliance_score ?? 0;
  result.compliance_grade = result.compliance_grade || "D";
  result.annex_iv_sections = result.annex_iv_sections || [];
  result.risk_management_assessment = result.risk_management_assessment || {};
  result.conformity_readiness = result.conformity_readiness || {};
  result.documentation_checklist = result.documentation_checklist || [];
  result.next_steps = result.next_steps || [];
  return result;
}

// ─── HTML ESCAPING ───
function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

// ─── PDF GENERATION ───
export function generatePDFReport(results, companyInfo, selectedSystems, systemDetails, deepDiveResults) {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  const refId = `VGL-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,"0")}${String(now.getDate()).padStart(2,"0")}-${(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID().slice(0,6) : Math.random().toString(36).substr(2,6)).toUpperCase()}`;
  const riskCounts = {}; Object.keys(RISK_TIERS).forEach(k=>{riskCounts[k]=(results.systems||[]).filter(s=>s.risk_tier===k).length;});
  const highRiskCount = riskCounts.HIGH + riskCounts.UNACCEPTABLE;
  const totalSystems = results.systems?.length || 0;
  const scoreColor = results.overall_readiness_score>=70?"#10b981":results.overall_readiness_score>=40?"#f59e0b":"#ef4444";
  const scoreLabel = results.overall_readiness_score>=70?"Good":results.overall_readiness_score>=40?"Needs Work":"Critical";

  // Risk tier dot colors (no emoji — pure text for PDF reliability)
  const riskDot = (tier) => {
    const t = RISK_TIERS[tier] || RISK_TIERS.MINIMAL;
    return `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.color};margin-right:6px;vertical-align:middle;"></span>`;
  };

  const systemRows = (results.systems||[]).sort((a,b)=>(RISK_TIERS[a.risk_tier]?.order??9)-(RISK_TIERS[b.risk_tier]?.order??9)).map(sys=>{
    const tier = RISK_TIERS[sys.risk_tier]||RISK_TIERS.MINIMAL;
    return `<div style="border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin-bottom:14px;page-break-inside:avoid;background:#fff;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <div style="font-size:15px;font-weight:700;color:#1e293b;">${escapeHtml(sys.name)}</div>
        <div style="padding:4px 12px;border-radius:20px;background:${tier.color}15;border:1px solid ${tier.color}40;color:${tier.color};font-size:12px;font-weight:600;">${riskDot(sys.risk_tier)}${tier.label}</div>
      </div>
      <p style="font-size:12px;color:#475569;line-height:1.6;margin:0 0 12px;">${escapeHtml(sys.reasoning)}</p>
      <table style="width:100%;border-collapse:collapse;"><tr style="vertical-align:top;">
        <td style="width:50%;padding-right:12px;"><div style="font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:6px;">Key Obligations</div>${(sys.key_obligations||[]).map(o=>`<div style="font-size:11px;color:#334155;margin-bottom:4px;padding-left:10px;border-left:2px solid ${tier.color}40;">${escapeHtml(o)}</div>`).join("")}</td>
        <td style="width:50%;padding-left:12px;"><div style="font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:6px;">Priority Actions</div>${(sys.priority_actions||[]).map(a=>`<div style="font-size:11px;color:#334155;margin-bottom:4px;padding-left:10px;border-left:2px solid #06b6d440;">${escapeHtml(a)}</div>`).join("")}</td>
      </tr></table>
      ${(sys.article_references||[]).length > 0 ? `<div style="margin-top:10px;padding:8px 12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;font-size:10px;color:#0369a1;"><strong>Legal basis:</strong> ${sys.article_references.map(a=>escapeHtml(a)).join(", ")}</div>` : ""}
      ${sys.annex_iii_category ? `<div style="margin-top:8px;padding:8px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;font-size:10px;color:#1d4ed8;"><strong>Annex III Category:</strong> ${escapeHtml(sys.annex_iii_category)}</div>` : ""}
      ${(sys.compliance_gaps||[]).length > 0 ? (typeof (sys.compliance_gaps[0]) === "object" ? `<div style="margin-top:8px;"><div style="font-size:10px;font-weight:700;color:#dc2626;margin-bottom:4px;">Compliance Gaps</div><table style="width:100%;border-collapse:collapse;font-size:10px;"><tr style="background:#fef2f2;"><th style="padding:4px 8px;text-align:left;color:#991b1b;border:1px solid #fecaca;">Gap</th><th style="padding:4px 8px;text-align:left;color:#991b1b;border:1px solid #fecaca;">Requirement</th><th style="padding:4px 8px;text-align:left;color:#991b1b;border:1px solid #fecaca;">Effort</th></tr>${sys.compliance_gaps.map((g,gi)=>`<tr style="background:${gi%2===0?"#fff":"#fef2f2"};"><td style="padding:4px 8px;color:#1e293b;border:1px solid #fecaca;">${escapeHtml(g.gap)}</td><td style="padding:4px 8px;color:#475569;border:1px solid #fecaca;">${escapeHtml(g.requirement)}</td><td style="padding:4px 8px;color:${g.effort==="High"?"#dc2626":g.effort==="Medium"?"#d97706":"#059669"};font-weight:600;border:1px solid #fecaca;">${escapeHtml(g.effort)}</td></tr>`).join("")}</table></div>` : `<div style="margin-top:8px;padding:8px 12px;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;font-size:10px;"><strong style="color:#dc2626;">Compliance gaps:</strong><ul style="margin:4px 0 0 16px;padding:0;color:#7f1d1d;">${sys.compliance_gaps.map(g=>`<li style="margin-bottom:2px;">${escapeHtml(typeof g === "string" ? g : g.gap || "")}</li>`).join("")}</ul></div>`) : ""}
      ${sys.safeguards_assessment ? (typeof sys.safeguards_assessment === "object" ? `<div style="margin-top:8px;font-size:10px;color:#64748b;line-height:1.5;"><strong>Safeguards:</strong> Reported: ${escapeHtml(String(sys.safeguards_assessment.reported || 0))} | Required: ${escapeHtml(String(sys.safeguards_assessment.required || 0))} | Missing: ${escapeHtml(String(sys.safeguards_assessment.missing || 0))} | Adequacy: <strong style="color:${sys.safeguards_assessment.adequacy==="Adequate"?"#059669":sys.safeguards_assessment.adequacy==="Partial"?"#d97706":"#dc2626"}">${escapeHtml(sys.safeguards_assessment.adequacy || "Unknown")}</strong></div>` : `<div style="margin-top:8px;font-size:10px;color:#64748b;line-height:1.5;"><strong>Safeguards assessment:</strong> ${escapeHtml(sys.safeguards_assessment)}</div>`) : ""}
      ${sys.cost_breakdown?.total && sys.cost_breakdown.total !== "Contact for estimate" ? `<div style="margin-top:8px;padding:8px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;font-size:10px;color:#92400e;"><strong>Est. Compliance Cost:</strong> ${sys.cost_breakdown.documentation ? "Documentation: "+escapeHtml(sys.cost_breakdown.documentation)+" | " : ""}${sys.cost_breakdown.technical_measures ? "Technical: "+escapeHtml(sys.cost_breakdown.technical_measures)+" | " : ""}${sys.cost_breakdown.conformity_assessment ? "Conformity: "+escapeHtml(sys.cost_breakdown.conformity_assessment)+" | " : ""}<strong style="color:#b45309;">Total: ${escapeHtml(sys.cost_breakdown.total)}</strong></div>` : ""}
      <div style="display:flex;gap:16px;margin-top:10px;padding-top:10px;border-top:1px solid #f1f5f9;font-size:11px;color:#64748b;flex-wrap:wrap;">
        <span>Effort: <strong style="color:${sys.estimated_effort==="High"?"#ef4444":sys.estimated_effort==="Medium"?"#f59e0b":"#10b981"}">${escapeHtml(sys.estimated_effort)}</strong></span><span style="color:#e2e8f0;">|</span><span>${escapeHtml(sys.deadline_relevance)}</span>
        ${sys.annex_iv_required?'<span style="color:#e2e8f0;">|</span><span style="color:#d97706;font-weight:600;">Annex IV Required</span>':''}
      </div></div>`;
  }).join("");

  let deepDiveSections = "";
  if (deepDiveResults && Object.keys(deepDiveResults).length > 0) {
    deepDiveSections = Object.entries(deepDiveResults).map(([sysName, dd]) => {
      if (!dd) return "";
      const gradeColor = dd.compliance_score>=70?"#10b981":dd.compliance_score>=40?"#f59e0b":"#ef4444";
      return `<div class="page-section">
        <div class="section-label" style="color:#6366f1;">Annex IV Deep Dive</div>
        <h2 class="section-title">${escapeHtml(sysName)}</h2>
        ${dd.executive_summary ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px 20px;margin-bottom:20px;page-break-inside:avoid;"><div style="font-size:10px;font-weight:700;color:#6366f1;text-transform:uppercase;margin-bottom:8px;">Executive Summary</div><p style="font-size:12px;color:#334155;line-height:1.7;margin:0;">${escapeHtml(dd.executive_summary)}</p></div>` : ""}
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr>
          <td style="width:33%;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;text-align:center;">
            <div style="font-size:10px;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Compliance Score</div>
            <div style="font-size:24px;font-weight:700;color:${gradeColor};">${dd.compliance_score}<span style="font-size:12px;color:#64748b;">/100</span></div>
            <div style="font-size:14px;font-weight:600;color:${gradeColor};">Grade ${dd.compliance_grade}</div>
          </td>
          <td style="width:8px;"></td>
          <td style="width:33%;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;text-align:center;">
            <div style="font-size:10px;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Time to Ready</div>
            <div style="font-size:24px;font-weight:700;color:#06b6d4;">${dd.conformity_readiness?.estimated_weeks_to_ready || "?"}<span style="font-size:12px;color:#64748b;"> weeks</span></div>
          </td>
          <td style="width:8px;"></td>
          <td style="width:33%;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;text-align:center;">
            <div style="font-size:10px;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Risk Mitigation</div>
            <div style="font-size:16px;font-weight:700;color:${dd.risk_management_assessment?.mitigation_adequacy==="Adequate"?"#10b981":"#f59e0b"};margin-top:6px;">${dd.risk_management_assessment?.mitigation_adequacy || "Unknown"}</div>
          </td>
        </tr></table>
        ${dd.regulatory_risk_score?.breakdown ? `<div style="margin-bottom:20px;padding:14px 18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;page-break-inside:avoid;">
          <div style="font-size:10px;font-weight:700;color:#6366f1;text-transform:uppercase;margin-bottom:10px;">Regulatory Risk Score: <span style="font-size:16px;">${dd.regulatory_risk_score.score || 0}</span><span style="font-size:10px;color:#64748b;">/100</span></div>
          ${["documentation","technical_measures","organizational_measures","data_governance"].map(dim => {
            const val = dd.regulatory_risk_score.breakdown[dim] || 0;
            const label = dim.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
            const barColor = val >= 70 ? "#10b981" : val >= 40 ? "#f59e0b" : "#ef4444";
            return `<div style="margin-bottom:6px;"><div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:2px;"><span style="color:#475569;">${label}</span><span style="font-weight:600;color:${barColor};">${val}/100</span></div><div style="height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden;"><div style="height:100%;width:${val}%;background:${barColor};border-radius:3px;"></div></div></div>`;
          }).join("")}
        </div>` : ""}
        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:10px;">Documentation Sections</div>
        ${(dd.annex_iv_sections||[]).map(sec => `
          <div style="border:1px solid #e2e8f0;border-radius:6px;padding:14px;margin-bottom:10px;page-break-inside:avoid;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
              <div style="font-size:12px;font-weight:600;color:#1e293b;">${sec.section_number ? "§"+sec.section_number+" " : ""}${escapeHtml(sec.title)}${sec.completeness_pct !== undefined ? ` <span style="font-size:10px;color:#64748b;font-weight:400;">(${sec.completeness_pct}% complete)</span>` : ""}</div>
              <span style="font-size:10px;padding:2px 8px;border-radius:10px;background:${sec.status_color==="green"?"#d1fae5":sec.status_color==="amber"?"#fef3c7":"#fee2e2"};color:${sec.status_color==="green"?"#059669":sec.status_color==="amber"?"#d97706":"#dc2626"};font-weight:600;">${escapeHtml(sec.status)}</span>
            </div>
            ${sec.completeness_pct !== undefined ? `<div style="height:4px;background:#e2e8f0;border-radius:2px;overflow:hidden;margin-bottom:8px;"><div style="height:100%;width:${sec.completeness_pct}%;background:${sec.completeness_pct>=70?"#10b981":sec.completeness_pct>=40?"#f59e0b":"#ef4444"};border-radius:2px;"></div></div>` : ""}
            <p style="font-size:11px;color:#475569;margin:0 0 8px;line-height:1.5;">${escapeHtml(sec.content_summary)}</p>
            ${sec.template_text ? `<div style="background:#f8fafc;border-left:3px solid #6366f1;padding:10px 14px;margin:8px 0;font-size:11px;color:#334155;line-height:1.6;font-style:italic;">${escapeHtml(sec.template_text)}</div>` : ""}
            ${sec.gaps?.length ? `<div style="font-size:10px;color:#dc2626;margin-top:6px;">Gaps: ${sec.gaps.map(g => escapeHtml(g)).join(" | ")}</div>` : ""}
            ${sec.conformity_notes ? `<div style="font-size:10px;color:#6366f1;margin-top:4px;">Conformity notes: ${escapeHtml(sec.conformity_notes)}</div>` : ""}
            ${(sec.action_items||[]).length > 0 ? `<div style="margin-top:8px;"><div style="font-size:9px;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:4px;">Action Items</div><table style="width:100%;border-collapse:collapse;font-size:10px;"><tr style="background:#f1f5f9;"><th style="padding:3px 6px;text-align:left;color:#64748b;border:1px solid #e2e8f0;">Task</th><th style="padding:3px 6px;text-align:left;color:#64748b;border:1px solid #e2e8f0;">Responsible</th><th style="padding:3px 6px;text-align:left;color:#64748b;border:1px solid #e2e8f0;">Deadline</th><th style="padding:3px 6px;text-align:left;color:#64748b;border:1px solid #e2e8f0;">Effort</th></tr>${sec.action_items.map((ai,aii)=>`<tr style="background:${aii%2===0?"#fff":"#f8fafc"};"><td style="padding:3px 6px;color:#334155;border:1px solid #e2e8f0;">${escapeHtml(ai.task)}</td><td style="padding:3px 6px;color:#475569;border:1px solid #e2e8f0;">${escapeHtml(ai.responsible)}</td><td style="padding:3px 6px;color:#475569;border:1px solid #e2e8f0;">${escapeHtml(ai.deadline)}</td><td style="padding:3px 6px;color:${ai.effort==="High"?"#dc2626":ai.effort==="Medium"?"#d97706":"#059669"};font-weight:600;border:1px solid #e2e8f0;">${escapeHtml(ai.effort)}</td></tr>`).join("")}</table></div>` : ""}
            ${(sec.evidence_checklist||[]).length > 0 ? `<div style="margin-top:6px;"><div style="font-size:9px;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:4px;">Evidence Checklist</div>${sec.evidence_checklist.map(ec=>`<div style="font-size:10px;margin-bottom:2px;color:${ec.status==="Available"||ec.status==="Complete"?"#059669":ec.status==="Partial"?"#d97706":"#dc2626"};">[${ec.status==="Available"||ec.status==="Complete"?"DONE":ec.status==="Partial"?"WIP":"TODO"}] ${escapeHtml(ec.document)} <span style="color:#94a3b8;">(${escapeHtml(ec.criticality)})</span></div>`).join("")}</div>` : ""}
          </div>
        `).join("")}
        ${(dd.documentation_checklist||[]).length > 0 ? `
        <div style="margin-top:16px;font-size:13px;font-weight:700;color:#0f172a;margin-bottom:10px;">Documentation Checklist</div>
        <table style="width:100%;border-collapse:collapse;">
          ${(dd.documentation_checklist||[]).map((item,i) => `
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:6px 0;width:24px;font-size:12px;color:${item.status==="Complete"?"#10b981":item.status==="In Progress"?"#f59e0b":"#ef4444"};font-weight:700;">${item.status==="Complete"?"[DONE]":item.status==="In Progress"?"[WIP]":"[TODO]"}</td>
            <td style="padding:6px 8px;font-size:11px;color:#334155;">${escapeHtml(item.item)}</td>
            <td style="padding:6px 0;width:60px;text-align:right;font-size:10px;padding:1px 6px;color:${item.priority==="Critical"?"#dc2626":item.priority==="High"?"#d97706":"#64748b"};font-weight:600;">${item.priority}</td>
          </tr>
          `).join("")}
        </table>` : ""}
      </div>`;
    }).join("");
  }

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>EU AI Act Report — ${escapeHtml(companyInfo.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#1e293b;background:#fff;line-height:1.5;-webkit-font-smoothing:antialiased;}
@page{size:A4;margin:20mm 18mm;}
@page:first{margin:0;}
.page-section{page-break-before:always;padding:0;}
.section-label{font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:6px;color:#06b6d4;}
.section-title{font-size:24px;font-weight:700;margin-bottom:8px;color:#0f172a;padding-bottom:10px;border-bottom:2px solid #06b6d4;}
.page-footer{margin-top:auto;padding-top:16px;border-top:1px solid #e2e8f0;font-size:9px;color:#94a3b8;display:flex;justify-content:space-between;}
@media print{
  body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  .page-section{page-break-before:always;}
  .no-break{page-break-inside:avoid;}
}
</style></head><body>

<!-- COVER PAGE (full bleed, no @page margins) -->
<div style="min-height:100vh;display:flex;flex-direction:column;padding:60px;background:linear-gradient(160deg,#080e1a 0%,#0f172a 50%,#1e293b 100%);color:#fff;page-break-after:always;">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:40px;">
    <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#06b6d4,#6366f1);display:flex;align-items:center;justify-content:center;">
      <div style="width:20px;height:20px;border:2px solid #fff;border-radius:4px;position:relative;">
        <div style="position:absolute;top:2px;left:50%;transform:translateX(-50%);width:2px;height:10px;background:#fff;border-radius:1px;"></div>
      </div>
    </div>
    <span style="font-size:22px;font-weight:700;letter-spacing:-0.01em;">VIGIL <span style="color:#06b6d4;">AI</span></span>
  </div>
  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
    <div style="font-size:11px;font-weight:600;color:#06b6d4;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:16px;">EU AI Act Compliance Assessment${deepDiveSections ? " + Annex IV Deep Dive" : ""}</div>
    <h1 style="font-size:36px;font-weight:700;letter-spacing:-0.03em;line-height:1.15;margin-bottom:12px;">${escapeHtml(companyInfo.name)}</h1>
    <h2 style="font-size:18px;font-weight:400;color:#94a3b8;margin-bottom:40px;">AI Systems Risk Classification &amp; Compliance Report</h2>
    <div style="width:60px;height:2px;background:linear-gradient(90deg,#06b6d4,#6366f1);margin-bottom:32px;border-radius:1px;"></div>
    <table style="font-size:13px;color:#94a3b8;border-collapse:collapse;margin-bottom:32px;">
      <tr><td style="padding:4px 24px 4px 0;color:#64748b;">Date</td><td style="color:#e2e8f0;font-weight:500;">${dateStr}</td></tr>
      <tr><td style="padding:4px 24px 4px 0;color:#64748b;">Reference</td><td style="color:#e2e8f0;font-weight:500;">${refId}</td></tr>
      <tr><td style="padding:4px 24px 4px 0;color:#64748b;">Industry</td><td style="color:#e2e8f0;font-weight:500;">${escapeHtml(companyInfo.industry)}</td></tr>
      <tr><td style="padding:4px 24px 4px 0;color:#64748b;">Systems Assessed</td><td style="color:#e2e8f0;font-weight:500;">${totalSystems}</td></tr>
    </table>
    <div style="padding:20px 24px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
      <table style="width:100%;border-collapse:collapse;"><tr style="vertical-align:top;">
        <td style="width:100px;text-align:center;padding-right:20px;border-right:1px solid rgba(255,255,255,0.08);">
          <div style="font-size:48px;font-weight:700;color:${scoreColor};line-height:1;">${results.overall_readiness_score}</div>
          <div style="font-size:11px;color:#64748b;margin-top:4px;">/100 Readiness</div>
        </td>
        <td style="padding-left:20px;">
          <div style="font-size:14px;font-weight:600;color:${scoreColor};margin-bottom:6px;">${scoreLabel}</div>
          <div style="font-size:12px;color:#94a3b8;line-height:1.6;">${escapeHtml(results.overall_summary?.substring(0, 200))}${(results.overall_summary||"").length > 200 ? "..." : ""}</div>
        </td>
      </tr></table>
    </div>
  </div>
  <div style="padding-top:24px;font-size:9px;color:#475569;border-top:1px solid rgba(255,255,255,0.05);">CONFIDENTIAL — Prepared by Vigil AI &bull; AI-generated, not legal advice &bull; www.vigilaiact.com</div>
</div>

<!-- EXECUTIVE SUMMARY -->
<div class="page-section">
  <div class="section-label">Section 1</div>
  <h2 class="section-title">Executive Summary</h2>
  <table style="width:100%;border-collapse:collapse;margin:20px 0 24px;"><tr>
    ${Object.entries(RISK_TIERS).map(([k,t])=>`<td style="padding:14px 8px;text-align:center;border:1px solid ${t.color}20;background:${t.color}06;">
      <div style="font-size:28px;font-weight:700;color:${t.color};line-height:1;">${riskCounts[k]}</div>
      <div style="font-size:10px;color:${t.color};font-weight:600;margin-top:4px;">${riskDot(k)}${t.label}</div>
    </td>`).join("")}
  </tr></table>
  <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
    ${[
      ["Company", escapeHtml(companyInfo.name), true],
      ["Industry", escapeHtml(companyInfo.industry), false],
      ["Size", escapeHtml(companyInfo.size), false],
      ["EU Presence", escapeHtml(companyInfo.euPresence || "Yes"), false],
      ["Est. Compliance Cost", results.estimated_compliance_cost||"Contact for estimate", false],
    ].map(([label, val, bold],i)=>`<tr style="background:${i%2===0?"#f8fafc":"#fff"};"><td style="padding:8px 12px;font-size:12px;color:#64748b;width:160px;border:1px solid #e2e8f0;">${label}</td><td style="padding:8px 12px;font-size:12px;${bold?"font-weight:700;":""}color:#1e293b;border:1px solid #e2e8f0;">${val}</td></tr>`).join("")}
  </table>
  <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:12px;">Top Risks</div>
  ${(results.top_3_risks||[]).map((r,i)=>`<div style="display:flex;gap:10px;margin-bottom:10px;"><div style="width:22px;height:22px;border-radius:50%;background:${i===0?"#ef4444":"#64748b"};color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${i+1}</div><div style="font-size:12px;color:#334155;line-height:1.6;padding-top:2px;">${escapeHtml(r)}</div></div>`).join("")}
  ${highRiskCount>0?`<div style="padding:14px 18px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;margin-top:16px;page-break-inside:avoid;"><div style="font-size:12px;font-weight:600;color:#dc2626;">${highRiskCount} high-risk system${highRiskCount>1?"s":""} require${highRiskCount===1?"s":""} action before August 2, 2026. Fines up to 7% of global revenue.</div></div>`:''}
  <div class="page-footer"><span>VIGIL AI — ${escapeHtml(companyInfo.name)}</span><span>${refId}</span></div>
</div>

${results.compliance_roadmap && (Object.values(results.compliance_roadmap).some(arr => arr?.length > 0)) ? `
<!-- COMPLIANCE ROADMAP -->
<div class="page-section">
  <div class="section-label" style="color:#06b6d4;">Compliance Planning</div>
  <h2 class="section-title">Compliance Roadmap</h2>
  <p style="font-size:12px;color:#475569;margin-bottom:20px;line-height:1.6;">Phased action plan to achieve EU AI Act compliance before the enforcement deadline.</p>
  <table style="width:100%;border-collapse:collapse;">
    <tr style="vertical-align:top;">
      ${[
        {key:"immediate_actions",label:"Immediate (0-30 days)",color:"#ef4444",bg:"#fef2f2"},
        {key:"short_term",label:"Short-term (1-3 months)",color:"#f59e0b",bg:"#fffbeb"},
        {key:"medium_term",label:"Medium-term (3-6 months)",color:"#06b6d4",bg:"#ecfeff"},
        {key:"pre_deadline",label:"Pre-deadline",color:"#8b5cf6",bg:"#f5f3ff"},
      ].map(phase => `
        <td style="width:25%;padding:10px;vertical-align:top;">
          <div style="border:1px solid ${phase.color}30;border-radius:8px;padding:14px;background:${phase.bg};min-height:120px;">
            <div style="font-size:10px;font-weight:700;color:${phase.color};text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;border-bottom:2px solid ${phase.color}40;padding-bottom:6px;">${phase.label}</div>
            ${(results.compliance_roadmap[phase.key]||[]).map(item => `<div style="font-size:11px;color:#334155;margin-bottom:5px;padding-left:8px;border-left:2px solid ${phase.color}40;">${escapeHtml(item)}</div>`).join("") || '<div style="font-size:11px;color:#94a3b8;font-style:italic;">No items</div>'}
          </div>
        </td>
      `).join("")}
    </tr>
  </table>
  <div class="page-footer"><span>VIGIL AI — ${escapeHtml(companyInfo.name)}</span><span>${refId}</span></div>
</div>
` : ""}
${results.regulatory_context ? `
<!-- REGULATORY CONTEXT -->
<div class="page-section">
  <div class="section-label">Regulatory Framework</div>
  <h2 class="section-title">EU AI Act — How It Applies to ${escapeHtml(companyInfo.name)}</h2>
  <div style="font-size:12px;color:#334155;line-height:1.8;margin-bottom:20px;white-space:pre-wrap;">${escapeHtml(results.regulatory_context)}</div>
  ${(results.key_dates||[]).length > 0 ? `
  <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:12px;">Key Compliance Dates</div>
  <table style="width:100%;border-collapse:collapse;">
    <tr style="background:#f1f5f9;"><th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#64748b;border:1px solid #e2e8f0;">Date</th><th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#64748b;border:1px solid #e2e8f0;">Milestone</th><th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#64748b;border:1px solid #e2e8f0;">Relevance</th></tr>
    ${results.key_dates.map((kd,i)=>`<tr style="background:${i%2===0?"#fff":"#f8fafc"};"><td style="padding:8px 12px;font-size:11px;color:#1e293b;font-weight:600;border:1px solid #e2e8f0;white-space:nowrap;">${escapeHtml(kd.date)}</td><td style="padding:8px 12px;font-size:11px;color:#1e293b;border:1px solid #e2e8f0;">${escapeHtml(kd.event)}</td><td style="padding:8px 12px;font-size:11px;color:#64748b;border:1px solid #e2e8f0;">${escapeHtml(kd.relevance)}</td></tr>`).join("")}
  </table>` : ""}
  <div class="page-footer"><span>VIGIL AI — ${escapeHtml(companyInfo.name)}</span><span>${refId}</span></div>
</div>
` : ""}
<!-- SYSTEM CLASSIFICATIONS -->
<div class="page-section">
  <div class="section-label">Section 2</div>
  <h2 class="section-title">System Classifications</h2>
  ${systemRows}
  <div class="page-footer"><span>VIGIL AI — ${escapeHtml(companyInfo.name)}</span><span>${refId}</span></div>
</div>

${(results.cross_system_risks||[]).length > 0 ? `
<!-- CROSS-SYSTEM RISK ANALYSIS -->
<div class="page-section">
  <div class="section-label" style="color:#d97706;">Risk Analysis</div>
  <h2 class="section-title" style="border-bottom-color:#d97706;">Cross-System Risk Analysis</h2>
  <p style="font-size:12px;color:#475569;margin-bottom:16px;line-height:1.6;">Risks identified across multiple AI systems that may compound or create interdependencies.</p>
  ${results.cross_system_risks.map((risk,i) => `
    <div style="display:flex;gap:12px;margin-bottom:12px;padding:12px 16px;border-radius:8px;background:${i%2===0?"#fffbeb":"#fff"};border:1px solid #fde68a;page-break-inside:avoid;">
      <div style="width:22px;height:22px;border-radius:50%;background:#d97706;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${i+1}</div>
      <div style="font-size:12px;color:#92400e;line-height:1.6;padding-top:2px;">${escapeHtml(risk)}</div>
    </div>
  `).join("")}
  <div class="page-footer"><span>VIGIL AI — ${escapeHtml(companyInfo.name)}</span><span>${refId}</span></div>
</div>
` : ""}

${deepDiveSections}

<!-- NEXT STEPS -->
<div class="page-section">
  <div class="section-label">Action Plan</div>
  <h2 class="section-title">Recommended Next Steps</h2>
  ${(results.recommended_first_steps||[]).map((s,i)=>`<div class="no-break" style="display:flex;gap:14px;margin-bottom:14px;padding:14px 18px;border-radius:8px;background:${i===0?'#f0fdfa':'#f8fafc'};border:1px solid ${i===0?'#06b6d430':'#e2e8f0'};">
    <div style="width:28px;height:28px;border-radius:50%;background:${i===0?'linear-gradient(135deg,#06b6d4,#6366f1)':'#e2e8f0'};color:${i===0?'#fff':'#64748b'};font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${i+1}</div>
    <div style="font-size:13px;color:#1e293b;line-height:1.6;padding-top:4px;">${escapeHtml(s)}</div>
  </div>`).join("")}

  <div style="margin-top:32px;padding:24px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
    <table style="width:100%;border-collapse:collapse;"><tr style="vertical-align:top;">
      <td style="width:36px;padding-right:12px;">
        <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#06b6d4,#6366f1);"></div>
      </td>
      <td>
        <div style="font-size:16px;font-weight:700;letter-spacing:-0.01em;margin-bottom:6px;">VIGIL <span style="color:#06b6d4;">AI</span></div>
        <div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">Report ID: ${refId} &bull; Generated: ${dateStr} &bull; &copy; ${now.getFullYear()} Vigil AI</div>
        <div style="font-size:9px;color:#cbd5e1;">This report is AI-generated and does not constitute legal advice. Consult qualified legal counsel for compliance decisions.</div>
      </td>
    </tr></table>
  </div>
</div>

</body></html>`;
  return { html, refId };
}

// ─── UI COMPONENTS ───
function ProgressBar({step,total}){return(<div role="progressbar" aria-valuenow={step+1} aria-valuemin={1} aria-valuemax={total} aria-label="Scan progress" style={{display:"flex",gap:"6px",marginBottom:"32px"}}>{Array.from({length:total},(_,i)=>(<div key={i} style={{flex:1,height:"4px",borderRadius:"2px",background:i<=step?"linear-gradient(90deg,#06B6D4,#6366F1)":"#1E293B",transition:"background 0.4s"}}/>))}</div>);}

function Input({label,value,onChange,placeholder,type="text",error:err}){const id=`input-${label.toLowerCase().replace(/\s+/g,"-")}`;return(<div style={{marginBottom:"16px"}}><label htmlFor={id} style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"6px",letterSpacing:"0.05em",textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif"}}>{label}</label><input id={id} type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",padding:"12px 14px",borderRadius:"8px",border:`1px solid ${err?"#EF4444":"#1E293B"}`,background:"#0B1222",color:"#E2E8F0",fontSize:"14px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box"}} onFocus={e=>e.target.style.borderColor=err?"#EF4444":"#6366F1"} onBlur={e=>e.target.style.borderColor=err?"#EF4444":"#1E293B"}/>{err&&<div style={{fontSize:"11px",color:"#EF4444",marginTop:"4px"}}>{err}</div>}</div>);}

function Select({label,value,onChange,options,placeholder,error:err}){const id=`select-${label.toLowerCase().replace(/\s+/g,"-")}`;return(<div style={{marginBottom:"16px"}}><label htmlFor={id} style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"6px",letterSpacing:"0.05em",textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif"}}>{label}</label><select id={id} value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"12px 14px",borderRadius:"8px",border:`1px solid ${err?"#EF4444":"#1E293B"}`,background:"#0B1222",color:value?"#E2E8F0":"#64748B",fontSize:"14px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box",cursor:"pointer"}}><option value="" style={{color:"#64748B"}}>{placeholder}</option>{options.map(o=><option key={o} value={o} style={{color:"#E2E8F0",background:"#0B1222"}}>{o}</option>)}</select>{err&&<div style={{fontSize:"11px",color:"#EF4444",marginTop:"4px"}}>{err}</div>}</div>);}

function Toggle({label,checked,onChange,description}){return(<div role="switch" aria-checked={checked} tabIndex={0} onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();onChange(!checked);}}} style={{display:"flex",alignItems:"flex-start",gap:"12px",marginBottom:"14px",cursor:"pointer",WebkitTapHighlightColor:"transparent"}} onClick={()=>onChange(!checked)}><div style={{width:"40px",minWidth:"40px",height:"22px",borderRadius:"11px",background:checked?"linear-gradient(90deg,#06B6D4,#6366F1)":"#1E293B",position:"relative",transition:"background 0.3s",marginTop:"1px"}}><div style={{width:"16px",height:"16px",borderRadius:"50%",background:"#fff",position:"absolute",top:"3px",left:checked?"21px":"3px",transition:"left 0.3s",boxShadow:"0 1px 3px rgba(0,0,0,0.3)"}}/></div><div><div style={{fontSize:"13px",fontWeight:500,color:"#E2E8F0",fontFamily:"'DM Sans',sans-serif"}}>{label}</div>{description&&<div style={{fontSize:"11px",color:"#64748B",marginTop:"2px",fontFamily:"'DM Sans',sans-serif"}}>{description}</div>}</div></div>);}

function Button({children,onClick,variant="primary",disabled,style:s}){const styles={primary:{background:"linear-gradient(135deg,#06B6D4,#6366F1)",color:"#fff",border:"none",fontWeight:600,boxShadow:"0 4px 14px rgba(99,102,241,0.3)"},secondary:{background:"transparent",color:"#94A3B8",border:"1px solid #1E293B",fontWeight:500},accent:{background:"linear-gradient(135deg,#8B5CF6,#6366F1)",color:"#fff",border:"none",fontWeight:600,boxShadow:"0 4px 14px rgba(139,92,246,0.3)"}};return(<button onClick={onClick} disabled={disabled} style={{padding:"12px 24px",borderRadius:"8px",fontSize:"14px",cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.5:1,fontFamily:"'DM Sans',sans-serif",transition:"all 0.2s",WebkitTapHighlightColor:"transparent",...(styles[variant]||styles.primary),...(s||{})}} onMouseEnter={e=>{if(!disabled)e.target.style.transform="translateY(-1px)";}} onMouseLeave={e=>{e.target.style.transform="translateY(0)";}}>{children}</button>);}

export function RiskBadge({tier}){const t=RISK_TIERS[tier];if(!t)return null;return(<span style={{display:"inline-flex",alignItems:"center",gap:"5px",padding:"4px 12px",borderRadius:"20px",background:t.color+"15",border:`1px solid ${t.color}40`,color:t.color,fontSize:"12px",fontWeight:600,fontFamily:"'DM Sans',sans-serif"}}>{t.icon} {t.label}</span>);}

export function ScoreGauge({score,size=140}){const c=score>=70?"#10B981":score>=40?"#F59E0B":"#EF4444";const l=score>=70?"Good":score>=40?"Needs Work":"Critical";const r=size*0.39,circ=2*Math.PI*r,off=((100-score)/100)*circ;return(<div style={{display:"flex",flexDirection:"column",alignItems:"center"}}><svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}><circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1E293B" strokeWidth="10"/><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth="10" strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:"stroke-dashoffset 1.5s ease"}}/><text x={size/2} y={size/2-4} textAnchor="middle" fill="#E2E8F0" fontSize="28" fontWeight="700" fontFamily="'DM Sans',sans-serif">{score}</text><text x={size/2} y={size/2+16} textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="'DM Sans',sans-serif">/100</text></svg><div style={{fontSize:"13px",fontWeight:600,color:c,marginTop:"-4px",fontFamily:"'DM Sans',sans-serif"}}>{l}</div></div>);}

// ─── LEAD CAPTURE (inline, non-blocking — for Discovery/free users) ───
function LeadCaptureCard({ onSubmit, dismissed, onDismiss }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  if (dismissed && !submitted) return null;

  if (submitted) {
    return (
      <div className="fade-up" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: "10px", padding: "14px 20px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "18px" }}>✅</span>
        <div style={{ fontSize: "13px", color: "#10B981" }}>You're on the list — we'll send compliance deadline reminders and product updates.</div>
      </div>
    );
  }

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  return (
    <div className="fade-up" style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.05), rgba(99,102,241,0.05))", border: "1px solid rgba(99,102,241,0.1)", borderRadius: "10px", padding: "16px 20px", marginBottom: "16px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", marginBottom: "10px" }}>
        <div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#E2E8F0" }}>📬 Get EU AI Act deadline reminders</div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>Stay ahead of enforcement milestones. No spam — only compliance-critical updates.</div>
        </div>
        <button onClick={onDismiss} aria-label="Close" style={{ background: "none", border: "none", color: "#475569", fontSize: "16px", cursor: "pointer", padding: "0 4px", flexShrink: 0, fontFamily: "'DM Sans',sans-serif" }}>×</button>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <input
          type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="your@company.eu"
          aria-label="Email address"
          onKeyDown={e => { if (e.key === "Enter" && valid) { Analytics.track("lead_capture_submit", { source: "results_inline", email_domain: email.split("@")[1] || "" }); onSubmit(email); setSubmitted(true); } }}
          style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid #1E293B", background: "#0B1222", color: "#E2E8F0", fontSize: "13px", outline: "none", fontFamily: "'DM Sans',sans-serif", minWidth: 0, boxSizing: "border-box" }}
          onFocus={e => e.target.style.borderColor = "#6366F1"}
          onBlur={e => e.target.style.borderColor = "#1E293B"}
        />
        <Button onClick={() => { Analytics.track("lead_capture_submit", { source: "results_inline", email_domain: email.split("@")[1] || "" }); onSubmit(email); setSubmitted(true); }} disabled={!valid} style={{ padding: "10px 16px", fontSize: "13px", flexShrink: 0 }}>Subscribe</Button>
      </div>
    </div>
  );
}

// ─── SAVE RESULTS PROMPT (auth-aware) ───
function SaveResultsPrompt({ saved, isLoggedIn }) {
  if (saved) return (
    <div className="fade-up" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", borderRadius: "8px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", marginBottom: "14px" }}>
      <span style={{ fontSize: "16px" }}>✅</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#10B981" }}>Results saved to your dashboard</div>
        <a href="/dashboard" style={{ fontSize: "11px", color: "#06B6D4", textDecoration: "none" }}>View dashboard →</a>
      </div>
    </div>
  );

  if (isLoggedIn) return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "8px", background: "rgba(255,255,255,0.02)", marginBottom: "14px" }}>
      <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", background: "#10B981", animation: "pulse 2s ease infinite" }} />
      <span style={{ fontSize: "11px", color: "#64748B" }}>Auto-saving to your dashboard...</span>
    </div>
  );

  return (
    <div style={{ padding: "14px 18px", borderRadius: "10px", marginBottom: "14px", background: "linear-gradient(135deg, rgba(6,182,212,0.05), rgba(99,102,241,0.05))", border: "1px solid rgba(99,102,241,0.12)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0", marginBottom: "2px" }}>💾 Save your results</div>
          <div style={{ fontSize: "11px", color: "#64748B" }}>Create a free account to access your scan history and get deadline reminders</div>
        </div>
        <SignInButton mode="modal" forceRedirectUrl="/dashboard">
          <button style={{ padding: "8px 18px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", color: "#fff", border: "none", fontSize: "12px", fontWeight: 600, cursor: "pointer", flexShrink: 0, fontFamily: "'DM Sans',sans-serif" }}>
            Save Results →
          </button>
        </SignInButton>
      </div>
    </div>
  );
}

// ─── LOGIN PROMPT MODAL ───
function LoginPromptModal({ action, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, backdropFilter: "blur(6px)", padding: "16px" }} onKeyDown={e => e.key === "Escape" && onClose()}>
      <div role="dialog" aria-modal="true" tabIndex={-1} ref={el => el && el.focus()} className="fade-up" style={{ background: "#0D1424", border: "1px solid #6366F130", borderRadius: "16px", padding: "clamp(24px,4vw,36px)", width: "480px", maxWidth: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", position: "relative", overflow: "hidden", outline: "none" }}>
        <div style={{ position: "absolute", top: 0, left: "15%", right: "15%", height: "2px", background: "linear-gradient(90deg, transparent, #6366F1, #06B6D4, transparent)" }} />

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>🔐</div>
          <h3 id="login-prompt-title" style={{ fontSize: "20px", fontWeight: 700, color: "#E2E8F0", fontFamily: "'Instrument Serif', serif", marginBottom: "8px" }}>
            Sign in to continue
          </h3>
          <p style={{ fontSize: "13px", color: "#94A3B8", lineHeight: 1.6 }}>
            {action === "deep_dive"
              ? "The Annex IV Deep Dive generates detailed compliance documentation. Sign in to ensure your results are saved and you don't lose any progress."
              : "Sign in to ensure your scan results and report are saved securely."}
          </p>
        </div>

        <div style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.15)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px" }}>
          <div style={{ fontSize: "12px", color: "#FBBF24", fontWeight: 600, marginBottom: "4px" }}>⚠️ Without an account</div>
          <div style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.5 }}>
            Your scan results are only saved in this browser session. If you close the tab or refresh, you may need to redo your scan. Signing in saves everything to your dashboard.
          </div>
        </div>

        <SignInButton mode="modal">
          <button style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: 700, borderRadius: "10px", border: "none", cursor: "pointer", background: "linear-gradient(135deg, #06B6D4, #6366F1)", color: "#fff", fontFamily: "'DM Sans', sans-serif", marginBottom: "10px" }}>
            Sign in to continue →
          </button>
        </SignInButton>

        <button onClick={onClose} style={{ width: "100%", padding: "10px", fontSize: "13px", fontWeight: 500, borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer", background: "transparent", color: "#64748B", fontFamily: "'DM Sans', sans-serif" }}>
          Continue without signing in
        </button>

        <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: "12px", right: "12px", background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: "18px", lineHeight: 1 }}>✕</button>
      </div>
    </div>
  );
}

// ─── PAYWALL MODAL ───
function PaywallModal({ feature, onCheckout, onClose, checkoutLoading }) {
  const icon = feature === "deep_dive" ? "🔬" : feature === "systems" ? "🔓" : "📄";
  const title = feature === "deep_dive" ? "Unlock Annex IV Deep Dive"
    : feature === "systems" ? "Scan more than 3 AI systems"
    : "Unlock Your Full Report";
  const desc = feature === "deep_dive" ? "Generate preliminary compliance documentation for your high-risk AI systems."
    : feature === "systems" ? "The free Discovery scan covers up to 3 systems. Upgrade to assess your full AI portfolio."
    : "Download a professional PDF report to share with your board, DPO, or legal team.";
  return (
    <div style={{ position: "fixed", inset: 0, background: checkoutLoading ? "transparent" : "rgba(0,0,0,0.75)", display: checkoutLoading ? "none" : "flex", alignItems: "center", justifyContent: "center", zIndex: checkoutLoading ? 1 : 9999, backdropFilter: checkoutLoading ? "none" : "blur(6px)", padding: "16px", pointerEvents: checkoutLoading ? "none" : "auto" }} onKeyDown={e => e.key === "Escape" && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="paywall-title" tabIndex={-1} ref={el => el && el.focus()} className="fade-up" style={{ background: "#0D1424", border: "1px solid #6366F130", borderRadius: "16px", padding: "clamp(24px,4vw,36px)", width: "480px", maxWidth: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", position: "relative", overflow: "hidden", outline: "none" }}>
        {/* Accent line */}
        <div style={{ position: "absolute", top: 0, left: "15%", right: "15%", height: "2px", background: "linear-gradient(90deg, transparent, #6366F1, #06B6D4, transparent)" }} />

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>{icon}</div>
          <h3 id="paywall-title" style={{ fontSize: "22px", fontWeight: 700, color: "#E2E8F0", margin: "0 0 6px", fontFamily: "'DM Sans',sans-serif", letterSpacing: "-0.02em" }}>
            {title}
          </h3>
          <p style={{ fontSize: "14px", color: "#94A3B8", margin: 0, lineHeight: 1.5 }}>
            {desc}
          </p>
        </div>

        {/* What's included */}
        <div style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.12)", borderRadius: "10px", padding: "16px 20px", marginBottom: "20px" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#6366F1", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>Assessment Report includes</div>
          {[
            "Full risk classification for all your AI systems",
            "Professional PDF report with readiness score",
            "Annex IV deep dive for high-risk systems",
            "Prioritized action plan & documentation checklists",
            "Compliance cost & timeline estimates",
          ].map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "7px" }}>
              <span style={{ color: "#06B6D4", fontSize: "13px", flexShrink: 0 }}>✓</span>
              <span style={{ fontSize: "13px", color: "#E2E8F0" }}>{f}</span>
            </div>
          ))}
        </div>

        {/* Price + CTA */}
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
            <span style={{ fontSize: "40px", fontWeight: 700, color: "#E2E8F0", fontFamily: "'Instrument Serif', Georgia, serif", letterSpacing: "-0.02em" }}>€199</span>
            <span style={{ fontSize: "14px", color: "#64748B" }}>one-time</span>
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", fontStyle: "italic" }}>What consultants charge €50,000+ for — in minutes</div>
        </div>

        <Button onClick={onCheckout} disabled={checkoutLoading} style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: 700, borderRadius: "10px" }}>
          {checkoutLoading
            ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}><span style={{ display: "inline-block", width: "16px", height: "16px", border: "2px solid #fff3", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Opening checkout...</span>
            : "Unlock Report — €199 →"}
        </Button>

        <button onClick={onClose} style={{ display: "block", width: "100%", background: "none", border: "none", color: "#475569", fontSize: "12px", cursor: "pointer", marginTop: "12px", fontFamily: "'DM Sans',sans-serif", padding: "8px" }}>
          {feature === "systems" ? "Continue with 3 systems" : "Continue with free results"}
        </button>

        {/* Trust signals */}
        <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginTop: "14px", flexWrap: "wrap" }}>
          {["🔒 Secure checkout", "🇪🇺 EU VAT handled", "📧 Instant delivery"].map(s => (
            <span key={s} style={{ fontSize: "10px", color: "#475569" }}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ───
function VigilAI() {
  // ── DEV PREVIEW MODE ──
  // Set NEXT_PUBLIC_DEV_UNLOCK=true in .env.local to bypass payment for testing
  const IS_DEV_UNLOCKED = process.env.NEXT_PUBLIC_DEV_UNLOCK === "true";

  // ── Clerk auth ──
  const { user, isLoaded: clerkLoaded } = useUser();
  const isLoggedIn = clerkLoaded && !!user;

  const [step, setStep] = useState(0);
  const [companyInfo, setCompanyInfo] = useState({ name: "", industry: "", size: "", euPresence: "Yes" });
  const [selectedSystems, setSelectedSystems] = useState([]);
  const [systemDetails, setSystemDetails] = useState({});
  const [customSystemName, setCustomSystemName] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedSystem, setExpandedSystem] = useState(null);
  const [deepDiveSystem, setDeepDiveSystem] = useState(null);
  const [deepDiveAnswers, setDeepDiveAnswers] = useState({});
  const [deepDiveResults, setDeepDiveResults] = useState({});
  const [deepDiveLoading, setDeepDiveLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  // ── CHANGE v6: PDF generation loading state ──
  const [pdfGenerating, setPdfGenerating] = useState(false);
  // ── CHANGE v7: Payment gating ──
  // Check localStorage for non-logged-in users who previously paid
  const [hasPaid, setHasPaid] = useState(() => {
    if (IS_DEV_UNLOCKED) return true;
    if (typeof window !== "undefined") {
      try { return localStorage.getItem("vigil_paid") === "true"; } catch (_) {}
    }
    return false;
  });
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallFeature, setPaywallFeature] = useState("pdf"); // "pdf" or "deep_dive"
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const checkoutTimeoutRef = useRef(null);
  const [pdfTrigger, setPdfTrigger] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);
  // ── CHANGE v7: Lead capture for free users ──
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadDismissed, setLeadDismissed] = useState(false);
  const [scanSaved, setScanSaved] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [loginPromptAction, setLoginPromptAction] = useState(null); // "deep_dive" or "pdf"
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const containerRef = useRef(null);
  const paymentPollRef = useRef(null);

  const LOADING_MESSAGES = [
    "Analysing risk tiers against EU AI Act...",
    "Checking Annex III high-risk criteria...",
    "Reviewing Article 50 transparency obligations...",
    "Assessing conformity assessment requirements...",
    "Cross-referencing Article 5 prohibited practices...",
    "Evaluating compliance gaps and cost estimates...",
    "Building your compliance roadmap...",
    "Preparing your readiness score...",
    "Almost there — finalising recommendations...",
  ];

  useEffect(() => {
    if (!loading) { setLoadingMsgIndex(0); return; }
    const interval = setInterval(() => {
      setLoadingMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [loading]);

  // ── Analytics: init + page view + step timer ──
  useEffect(() => {
    if (!Analytics._ready) Analytics.init();
    Analytics.track("scanner_page_view");
    Analytics.startTimer("step_0");
  }, []);

  useEffect(() => { if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => () => {
    if (checkoutTimeoutRef.current) clearTimeout(checkoutTimeoutRef.current);
    if (paymentPollRef.current) clearInterval(paymentPollRef.current);
  }, []);

  // ── Server-side purchase verification helper ──
  const verifyPurchase = useCallback(async () => {
    if (!isLoggedIn) return false;
    try {
      const res = await fetch("/api/verify-purchase", { method: "POST" });
      const data = await res.json();
      return !!data.verified;
    } catch {
      return false;
    }
  }, [isLoggedIn]);

  // ── Verify paid status via Clerk userId ──
  useEffect(() => {
    if (IS_DEV_UNLOCKED) return;
    if (!isLoggedIn) return;
    fetch("/api/verify-purchase", { method: "POST" })
      .then(r => r.json())
      .then(data => {
        if (data.verified) {
          setHasPaid(true);
          try { localStorage.setItem("vigil_paid", "true"); } catch (_) {}
          // Check if we have saved scan state from a checkout redirect
          try {
            const saved = sessionStorage.getItem("vigil_checkout_state");
            if (saved) {
              const state = JSON.parse(saved);
              sessionStorage.removeItem("vigil_checkout_state");
              if (state.results && !results) {
                setResults(state.results);
                setCompanyInfo(state.companyInfo || companyInfo);
                setSelectedSystems(state.selectedSystems || []);
                setSystemDetails(state.systemDetails || {});
                setDeepDiveResults(state.deepDiveResults || {});
                setStep(4);
                // Auto-save to dashboard
                fetch("/api/save-scan", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ results: state.results, companyInfo: state.companyInfo, selectedSystems: state.selectedSystems }),
                }).then(r => r.json()).then(d => { if (d.saved || d.scanId) setScanSaved(true); }).catch(() => {});
                // Trigger PDF if that was the feature
                if (state.paywallFeature === "pdf") {
                  setTimeout(() => setPdfTrigger(true), 1000);
                }
              }
            }
          } catch (_) {}
        }
      })
      .catch(() => {});
  }, [isLoggedIn]);

  // ── Paddle payment success handler ──
  // Paddle calls this directly via the eventCallback — no postMessage needed.
  const checkoutInProgressRef = useRef(false);
  const paddleInstanceRef = useRef(null);
  const handlePaddleSuccess = useRef(null);
  handlePaddleSuccess.current = async () => {
    // IMMEDIATELY grant UI access — don't wait for webhook verification.
    setHasPaid(true);
    try { localStorage.setItem("vigil_paid", "true"); } catch (_) {}
    setShowPaywall(false);
    setCheckoutLoading(false);
    checkoutInProgressRef.current = false;

    // Close Paddle overlay explicitly so it doesn't block the page
    try {
      if (paddleInstanceRef.current?.Checkout?.close) {
        paddleInstanceRef.current.Checkout.close();
      }
    } catch (_) {}

    Analytics.track("payment_success", {
      feature: paywallFeature,
      system_count: results?.systems?.length || 0,
      readiness_score: results?.overall_readiness_score,
    });

    // Save scan to dashboard now that they've paid (in case it wasn't saved before)
    if (isLoggedIn && results) {
      fetch("/api/save-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results, companyInfo, selectedSystems }),
      })
        .then(r => r.json())
        .then(data => { if (data.saved || data.scanId) setScanSaved(true); })
        .catch(() => {});
    }

    // Trigger PDF after a short delay to let Paddle overlay fully close
    // and React state settle
    const triggerFeature = paywallFeature;
    setTimeout(() => {
      if (triggerFeature === "pdf") {
        setPdfTrigger(true);
      }
    }, 800);

    // Verify webhook in background (non-blocking) — for server-side record keeping
    try {
      const delays = [2000, 4000, 8000];
      for (const delay of delays) {
        await new Promise(r => setTimeout(r, delay));
        if (await verifyPurchase()) {
          console.log("[payment] Webhook confirmed.");
          return;
        }
      }
      console.warn("[payment] Checkout completed but webhook not yet confirmed. UI access granted, will re-verify on next page load.");
    } catch (_) {
      // Silent — never block the user's flow
    }
  };

  // ── Persist scan state to sessionStorage so it survives page reloads ──
  useEffect(() => {
    if (results) {
      try {
        sessionStorage.setItem("vigil_scan_state", JSON.stringify({
          results, companyInfo, selectedSystems, systemDetails, deepDiveResults, step,
        }));
      } catch (_) {}
    }
  }, [results, deepDiveResults, step]);

  // ── Restore scan state from sessionStorage on mount ──
  useEffect(() => {
    if (results) return; // Already have results, skip
    try {
      const saved = sessionStorage.getItem("vigil_scan_state");
      if (saved) {
        const state = JSON.parse(saved);
        if (state.results) {
          setResults(state.results);
          if (state.companyInfo) setCompanyInfo(state.companyInfo);
          if (state.selectedSystems) setSelectedSystems(state.selectedSystems);
          if (state.systemDetails) setSystemDetails(state.systemDetails);
          if (state.deepDiveResults) setDeepDiveResults(state.deepDiveResults);
          if (state.step) setStep(state.step);
        }
      }
    } catch (_) {}
  }, []);

  // ── Post-payment PDF trigger (avoids race condition with async state update) ──
  const openPDFRef = useRef(null);
  useEffect(() => { openPDFRef.current = openPDF; });
  useEffect(() => {
    if (hasPaid && pdfTrigger && results) {
      setPdfTrigger(false);
      openPDFRef.current(null);
    }
  }, [hasPaid, pdfTrigger, results]);

  // ── Exit intent warning — fires when user has results but hasn't paid ──
  // Disabled during checkout to prevent "leave site?" prompt after payment
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (results && !hasPaid && !checkoutInProgressRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [results, hasPaid]);

  // ── Open Paddle checkout ──
  const openCheckout = async (feature) => {
    if (!PADDLE_CLIENT_TOKEN || !PADDLE_PRICE_ID) {
      setError("Checkout is not configured yet. Please try again later.");
      return;
    }
    setCheckoutLoading(true);
    setShowPaywall(false); // Hide modal so Paddle overlay is visible
    checkoutInProgressRef.current = true;
    // Save scan state to sessionStorage in case Paddle redirects or opens new tab
    try {
      sessionStorage.setItem("vigil_checkout_state", JSON.stringify({
        results, companyInfo, selectedSystems, systemDetails, deepDiveResults, paywallFeature: feature,
      }));
    } catch (_) {}

    // Start polling for payment confirmation as a fallback
    // This catches cases where Paddle's eventCallback doesn't fire
    if (isLoggedIn) {
      let pollCount = 0;
      paymentPollRef.current = setInterval(async () => {
        pollCount++;
        // Stop polling after 60 seconds (20 attempts) to prevent infinite API calls
        if (pollCount > 20) {
          clearInterval(paymentPollRef.current);
          paymentPollRef.current = null;
          console.log("[payment] Polling stopped after 60s — will verify on next page load");
          return;
        }
        try {
          const res = await fetch("/api/verify-purchase", { method: "POST" });
          const data = await res.json();
          if (data.verified) {
            clearInterval(paymentPollRef.current);
            paymentPollRef.current = null;
            console.log("[payment] Detected via polling fallback");
            handlePaddleSuccess.current();
          }
        } catch (_) {}
      }, 3000); // Check every 3 seconds
    }

    Analytics.track("paywall_checkout_clicked", { feature });

    // Safety timeout: if Paddle hangs for any reason, reset after 12s
    const safetyTimeout = setTimeout(() => {
      if (checkoutInProgressRef.current) {
        if (paymentPollRef.current) { clearInterval(paymentPollRef.current); paymentPollRef.current = null; }
        checkoutInProgressRef.current = false;
        setCheckoutLoading(false);
        setShowPaywall(true);
        setError("Checkout could not be opened. Please try again or contact support.");
        Analytics.track("checkout_error", { error: "safety_timeout" });
      }
    }, 12000);

    try {
      console.log("[paddle] Loading paddle instance...");
      const paddle = await loadPaddle();
      clearTimeout(safetyTimeout);
      console.log("[paddle] Got instance, opening checkout...", { priceId: PADDLE_PRICE_ID });
      paddleInstanceRef.current = paddle;
      const userEmail = user?.emailAddresses?.[0]?.emailAddress;
      console.log("[paddle] Customer email:", userEmail || "(none - not logged in)");

      // Set global event handler BEFORE opening checkout
      let paymentJustCompleted = false;
      _paddleEventHandler = (event) => {
        console.log("[paddle] Event received:", event.name || event.type, JSON.stringify(event).slice(0, 300));
        const name = event.name || event.type || "";
        if (name === "checkout.completed" || name === "checkout.payment.complete" || name === "transaction.completed") {
          console.log("[paddle] PAYMENT COMPLETED — unlocking features");
          paymentJustCompleted = true;
          if (paymentPollRef.current) { clearInterval(paymentPollRef.current); paymentPollRef.current = null; }
          handlePaddleSuccess.current();
        }
        if (name === "checkout.closed" || name === "checkout.close" || name === "checkout.dismissed") {
          console.log("[paddle] Checkout closed/dismissed, paymentJustCompleted:", paymentJustCompleted);
          setCheckoutLoading(false);
          checkoutInProgressRef.current = false;
          if (!paymentJustCompleted) {
            // Only reopen paywall if they closed without paying
            if (paymentPollRef.current) { clearInterval(paymentPollRef.current); paymentPollRef.current = null; }
            setShowPaywall(true);
          }
        }
      };

      paddle.Checkout.open({
        items: [{ priceId: PADDLE_PRICE_ID, quantity: 1 }],
        customer: userEmail ? { email: userEmail } : undefined,
        settings: {
          displayMode: "overlay",
          theme: "dark",
          locale: "en",
        },
      });
    } catch (e) {
      clearTimeout(safetyTimeout);
      if (paymentPollRef.current) { clearInterval(paymentPollRef.current); paymentPollRef.current = null; }
      console.error("Checkout error:", e);
      setError("Could not open checkout. Please try again.");
      checkoutInProgressRef.current = false;
      setCheckoutLoading(false);
      setShowPaywall(true);
      Analytics.track("checkout_error", { error: e?.message });
    }
  };

  // ── CHANGE v7: Paywall gate helper ──
  const requirePayment = (feature) => {
    if (hasPaid) return false; // already paid, no gate
    setPaywallFeature(feature);
    setShowPaywall(true);
    const hrCount = (results?.systems || []).filter(s => s.risk_tier === "HIGH" || s.risk_tier === "UNACCEPTABLE").length;
    Analytics.track("paywall_shown", {
      feature,
      system_count: results?.systems?.length || 0,
      readiness_score: results?.overall_readiness_score,
      has_high_risk: hrCount > 0,
    });
    return true; // gated
  };

  const effectiveSystemLimit = (IS_DEV_UNLOCKED || hasPaid) ? 20 : DISCOVERY_SYSTEM_LIMIT;

  const toggleSystem = (sys) => {
    const exists = selectedSystems.find(s => s.name === sys.name);
    if (exists) {
      setSelectedSystems(p => p.filter(s => s.name !== sys.name));
      setSystemDetails(p => { const n={...p}; delete n[sys.name]; return n; });
      Analytics.track("system_deselected", { system: sys.name, category: sys.category });
    } else {
      // ── CHANGE v7: Discovery tier system limit ──
      if (!hasPaid && selectedSystems.length >= effectiveSystemLimit) {
        Analytics.track("system_limit_hit", { attempted: sys.name, current_count: selectedSystems.length });
        requirePayment("systems");
        return;
      }
      setSelectedSystems(p => [...p, sys]);
      setSystemDetails(p => ({...p, [sys.name]: { affectsRights:false, autonomousDecisions:false, usesPersonalData:false, euDeployed:true, purpose:"", sector:"", provider:"", dataSources:"", outputType:"", scaleOfImpact:"", safeguards:[] }}));
      Analytics.track("system_selected", { system: sys.name, category: sys.category, total_selected: selectedSystems.length + 1 });
    }
  };
  const addCustomSystem = () => {
    if(!customSystemName.trim())return;
    // ── CHANGE v7: Discovery tier system limit ──
    if (!hasPaid && selectedSystems.length >= effectiveSystemLimit) {
      Analytics.track("system_limit_hit", { attempted: customSystemName.trim(), current_count: selectedSystems.length });
      requirePayment("systems");
      return;
    }
    Analytics.track("custom_system_added", { system_name: customSystemName.trim() });
    toggleSystem({name:customSystemName.trim(),category:"Custom",desc:"User-defined"});
    setCustomSystemName("");
  };
  const updateSD = (n,f,v) => {
    setSystemDetails(p=>({...p,[n]:{...p[n],[f]:v}}));
    // Track toggle interactions (the boolean fields are the most valuable signals)
    if (typeof v === "boolean") {
      Analytics.track("system_toggle", { system: n, field: f, value: v });
    }
  };

  const runAnalysis = async () => {
    setLoading(true); setError(null);
    try {
      Analytics.track("classification_started", {
        system_count: selectedSystems.length,
        systems: selectedSystems.map(s => s.name),
        industry: companyInfo.industry,
        company_size: companyInfo.size,
        step_3_duration_s: Analytics.getElapsed("step_3"),
      });
      Analytics.startTimer("classification");
      const enriched = selectedSystems.map(s=>({...s,...systemDetails[s.name]}));
      const res = await classifyWithAI(enriched, companyInfo);
      setResults(res); setStep(4);
      // Auto-save for logged-in users
      if (isLoggedIn) {
        fetch("/api/save-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ results: res, companyInfo, selectedSystems }),
        })
          .then(r => r.json())
          .then(data => { if (data.saved || data.scanId) setScanSaved(true); })
          .catch(() => {}); // silent fail — never block the UI
      }
      const riskCounts = {};
      (res.systems||[]).forEach(s => { riskCounts[s.risk_tier] = (riskCounts[s.risk_tier]||0) + 1; });
      Analytics.track("classification_success", {
        duration_s: Analytics.getElapsed("classification"),
        readiness_score: res.overall_readiness_score,
        risk_distribution: riskCounts,
        system_count: res.systems?.length || 0,
        has_high_risk: (riskCounts.HIGH||0) + (riskCounts.UNACCEPTABLE||0) > 0,
      });
    } catch(e) {
      console.error("Classification error:", e);
      setError(apiErrorMessage(e) || e.message);
      try {
        Analytics.track("classification_error", {
          duration_s: Analytics.getElapsed("classification"),
          error_type: e?.message === "TIMEOUT" ? "timeout" : e?.status ? `http_${e.status}` : "unknown",
          system_count: selectedSystems.length,
        });
      } catch(_) { /* never let analytics block recovery */ }
    } finally {
      setLoading(false);
    }
  };

  const startDeepDive = (sys) => {
    setDeepDiveSystem(sys); setDeepDiveAnswers({}); setStep(6);
    Analytics.track("deep_dive_started", { system: sys.name, risk_tier: sys.risk_tier });
    Analytics.startTimer("deep_dive");
  };

  const runDeepDive = async () => {
    setDeepDiveLoading(true); setError(null);
    try {
      const answeredCount = Object.values(deepDiveAnswers).filter(v => v && v.trim()).length;
      Analytics.track("deep_dive_submitted", {
        system: deepDiveSystem.name,
        questions_answered: answeredCount,
        questions_total: ANNEX_IV_QUESTIONS.length,
        questionnaire_duration_s: Analytics.getElapsed("deep_dive"),
      });
      Analytics.startTimer("deep_dive_api");
      const res = await generateDeepDive(deepDiveSystem, deepDiveAnswers, companyInfo);
      setDeepDiveResults(p => ({...p, [deepDiveSystem.name]: res})); setStep(7);
      Analytics.track("deep_dive_success", {
        system: deepDiveSystem.name,
        compliance_score: res.compliance_score,
        compliance_grade: res.compliance_grade,
        duration_s: Analytics.getElapsed("deep_dive_api"),
        weeks_to_ready: res.conformity_readiness?.estimated_weeks_to_ready,
      });
    } catch(e) {
      console.error("Deep dive error:", e);
      setError(apiErrorMessage(e) || e.message);
      try {
        Analytics.track("deep_dive_error", {
          system: deepDiveSystem?.name,
          duration_s: Analytics.getElapsed("deep_dive_api"),
          error_type: e?.message === "TIMEOUT" ? "timeout" : "unknown",
        });
      } catch(_) { /* never let analytics block recovery */ }
    } finally {
      setDeepDiveLoading(false);
    }
  };

  // ── PDF download: server-side (PDFShift) → fallback to print-to-PDF ──
  const openPDF = async (leadInfo) => {
    if (!canDownloadPDF) return;
    setPdfGenerating(true);

    try {
      Analytics.track("pdf_generated", {
        has_deep_dives: Object.keys(deepDiveResults).length > 0,
        system_count: results?.systems?.length || 0,
        readiness_score: results?.overall_readiness_score,
      });

      const { html, refId } = generatePDFReport(results, companyInfo, selectedSystems, systemDetails, deepDiveResults);
      const pdfFilename = `VIGIL-AI_${companyInfo.name.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "")}_${refId}.pdf`;

      // Try server-side PDF first (PDFShift — one-click download)
      if (isLoggedIn) {
        try {
          const serverRes = await fetch("/api/generate-pdf", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ html, filename: pdfFilename }),
          });
          if (serverRes.ok && serverRes.headers.get("content-type")?.includes("application/pdf")) {
            const blob = await serverRes.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = pdfFilename;
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 5000);
            Analytics.track("pdf_download_success", { method: "server", file_ref: refId });
            setPdfReady(true);
            return;
          }
          // Server returned fallback signal — continue to print-to-PDF
        } catch (serverErr) {
          console.warn("[PDF] Server unavailable, using print fallback:", serverErr.message);
        }
      }

      // Fallback: open report in new tab with auto-print dialog
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank");

      if (win) {
        win.addEventListener("load", () => {
          setTimeout(() => { win.print(); }, 1500);
        });
        Analytics.track("pdf_download_success", { method: "print", file_ref: refId });
        setPdfReady(true);
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = `${pdfFilename.replace(".pdf", "")}.html`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setError("Pop-up was blocked. The report was downloaded as HTML — open it and use File → Print → Save as PDF.");
      }

      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch (e) {
      console.error("PDF generation error:", e);
      setError("Failed to generate the report. Please try again.");
      Analytics.track("pdf_error", { error: e?.message });
    } finally {
      setPdfGenerating(false);
    }
  };

  const validateStep0 = () => {
    const errs = {};
    if (!companyInfo.name.trim()) errs.name = "Company name is required.";
    if (!companyInfo.industry) errs.industry = "Please select an industry.";
    if (!companyInfo.size) errs.size = "Please select company size.";
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const goToStep1 = () => {
    setError(null);
    const errs = {};
    if (!companyInfo.name.trim()) errs.name = "Company name is required.";
    if (!companyInfo.industry) errs.industry = "Please select an industry.";
    if (!companyInfo.size) errs.size = "Please select company size.";
    setValidationErrors(errs);
    if (Object.keys(errs).length === 0) {
      setStep(1);
      Analytics.track("funnel_step_complete", { from: 0, to: 1, step_name: "company_setup", duration_s: Analytics.getElapsed("step_0"), industry: companyInfo.industry, company_size: companyInfo.size });
      Analytics.startTimer("step_1");
    } else {
      Analytics.track("validation_failed", { step: 0, errors: Object.keys(errs) });
    }
  };
  const goToStep2 = () => {
    if (selectedSystems.length === 0) { setError("Please select at least one AI system."); Analytics.track("validation_failed", { step: 1, reason: "no_systems" }); return; }
    setError(null); setStep(2);
    Analytics.track("funnel_step_complete", { from: 1, to: 2, step_name: "system_selection", duration_s: Analytics.getElapsed("step_1"), system_count: selectedSystems.length, systems: selectedSystems.map(s => s.name) });
    Analytics.startTimer("step_2");
  };

  const highRiskSystems = results?.systems?.filter(s => s.risk_tier === "HIGH" || s.risk_tier === "UNACCEPTABLE") || [];
  const pendingDeepDives = highRiskSystems.filter(sys => !deepDiveResults[sys.name]);
  const canDownloadPDF = pendingDeepDives.length === 0;
  const canP0 = companyInfo.name && companyInfo.industry && companyInfo.size;
  const canP1 = selectedSystems.length > 0;

  return (
    <div ref={containerRef} style={{ minHeight: "100vh", background: "#080E1A", fontFamily: "'DM Sans',sans-serif", color: "#E2E8F0", overflowY: "auto" }}>
      <style>{`
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:6px;}
        ::-webkit-scrollbar-track{background:#080E1A;}
        ::-webkit-scrollbar-thumb{background:#1E293B;border-radius:3px;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        @keyframes loading-bar{0%{left:-40%;} 100%{left:100%;}}
        *:focus-visible{outline:2px solid #06B6D4;outline-offset:3px;border-radius:6px;}
        @keyframes spin{to{transform:rotate(360deg);}}
        .fade-up{animation:fadeUp 0.5s ease forwards;}
        .card-hover{transition:border-color 0.2s,box-shadow 0.2s,transform 0.2s;}
        .card-hover:hover{border-color:#6366F150!important;box-shadow:0 0 20px rgba(99,102,241,0.08)!important;transform:translateY(-1px);}
        .sys-card{transition:border-color 0.2s,background 0.2s,transform 0.15s;}
        .sys-card:hover{border-color:#6366F140!important;background:#111B2E!important;transform:translateY(-1px);}

        .sys-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .risk-dist-row { display: flex; gap: 8px; }
        .risk-dist-row > div { flex: 1; }
        .results-top-grid { display: grid; grid-template-columns: 160px 1fr; gap: 14px; }
        .dd-score-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
        .detail-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .step-buttons { display: flex; justify-content: space-between; gap: 10px; }
        .scanner-container { max-width: 900px; margin: 0 auto; padding: 28px 24px 64px; }
        .dd-banner-flex { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

        @media (max-width: 768px) {
          .sys-grid { grid-template-columns: 1fr !important; }
          .results-top-grid { grid-template-columns: 1fr !important; }
          .dd-score-grid { grid-template-columns: 1fr !important; }
          .detail-2col { grid-template-columns: 1fr !important; }
          .risk-dist-row { flex-wrap: wrap; }
          .risk-dist-row > div { flex: 1 1 calc(50% - 4px); min-width: calc(50% - 4px); }
          .scanner-container { padding: 20px 16px 48px; }
          .dd-banner-flex { flex-direction: column; align-items: flex-start; }
          .step-buttons { flex-wrap: wrap; }
        }

        @media (max-width: 420px) {
          .scanner-container { padding: 16px 12px 40px; }
          .risk-dist-row > div { flex: 1 1 calc(50% - 4px); }
        }
      `}</style>

      {showPaywall && <PaywallModal feature={paywallFeature} checkoutLoading={checkoutLoading} onCheckout={() => openCheckout(paywallFeature)} onClose={() => { setShowPaywall(false); Analytics.track("paywall_dismissed", { feature: paywallFeature }); }} />}

      {showLoginPrompt && <LoginPromptModal action={loginPromptAction} onClose={() => { setShowLoginPrompt(false); if (loginPromptAction === "deep_dive") { setStep(5); Analytics.track("deep_dive_continued_without_login"); } }} />}

      {IS_DEV_UNLOCKED && (
        <div style={{
          background: "linear-gradient(135deg, #D97706, #F59E0B)",
          color: "#fff",
          fontSize: "12px",
          fontWeight: 600,
          textAlign: "center",
          padding: "8px 16px",
          fontFamily: "'DM Sans',sans-serif",
          letterSpacing: "0.03em",
        }}>
          ⚡ DEV PREVIEW MODE — All paid features unlocked. Remove NEXT_PUBLIC_DEV_UNLOCK to disable.
        </div>
      )}

      {/* HEADER */}
      <div style={{ borderBottom: "1px solid #111827", padding: "14px clamp(16px, 3vw, 32px)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(180deg,#0B1222,#080E1A)", position: "sticky", top: 0, zIndex: 100, gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", flexShrink: 0 }} onClick={() => { if(results) setStep(4); }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "linear-gradient(135deg,#06B6D4,#6366F1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>🛡</div>
          <span style={{ fontSize: "17px", fontWeight: 700 }}><span style={{ color: "#E2E8F0" }}>VIGIL</span><span style={{ color: "#06B6D4" }}> AI</span></span>
          <span style={{ fontSize: "10px", color: hasPaid ? "#06B6D4" : "#475569", marginLeft: "6px", padding: "2px 7px", borderRadius: "4px", background: hasPaid ? "#06B6D415" : "#111827", border: hasPaid ? "1px solid #06B6D430" : "none" }}>{hasPaid ? "✓ ASSESSMENT" : "FREE SCAN"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          {step >= 5 && <button onClick={() => { setStep(4); Analytics.track("nav_back_to_dashboard", { from_step: step }); }} style={{ fontSize: "12px", color: "#06B6D4", background: "none", border: "1px solid #06B6D430", borderRadius: "6px", padding: "6px 12px", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}>← Results</button>}
          <div style={{ fontSize: "12px", color: "#64748B", whiteSpace: "nowrap" }}>{step >= 5 ? "Annex IV" : "Scanner"}</div>
          {isLoggedIn && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <a href="/dashboard" style={{ fontSize: "12px", color: "#64748B", textDecoration: "none", fontFamily: "'DM Sans',sans-serif" }}>Dashboard</a>
              <UserButton afterSignOutUrl="/" />
            </div>
          )}
        </div>
      </div>

      <div className="scanner-container">
        {step < 4 && <ProgressBar step={step} total={4} />}

        {/* ═══ STEP 0: COMPANY ═══ */}
        {step===0 && (<div className="fade-up"><div style={{marginBottom:"28px"}}><div style={{fontSize:"11px",fontWeight:600,color:"#06B6D4",letterSpacing:"0.1em",marginBottom:"6px",textTransform:"uppercase"}}>Step 1 of 4</div><h1 style={{fontSize:"clamp(22px,4vw,26px)",fontWeight:700,margin:"0 0 8px",letterSpacing:"-0.02em"}}>Tell us about your company</h1><p style={{fontSize:"14px",color:"#64748B",margin:0}}>We'll contextualize your AI Act risk assessment.</p></div>
          <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"clamp(16px,3vw,24px)"}}><Input label="Company Name" value={companyInfo.name} onChange={v=>{setCompanyInfo(p=>({...p,name:v}));if(validationErrors.name)setValidationErrors(p=>({...p,name:undefined}));}} placeholder="e.g. Acme Technologies GmbH" error={validationErrors.name}/><Select label="Industry" value={companyInfo.industry} onChange={v=>{setCompanyInfo(p=>({...p,industry:v}));if(validationErrors.industry)setValidationErrors(p=>({...p,industry:undefined}));}} options={INDUSTRIES} placeholder="Select industry" error={validationErrors.industry}/><Select label="Company Size" value={companyInfo.size} onChange={v=>{setCompanyInfo(p=>({...p,size:v}));if(validationErrors.size)setValidationErrors(p=>({...p,size:undefined}));}} options={COMPANY_SIZES} placeholder="Select size" error={validationErrors.size}/><Select label="EU Presence" value={companyInfo.euPresence} onChange={v=>setCompanyInfo(p=>({...p,euPresence:v}))} options={["Yes — headquartered in EU","Yes — operations in EU","No — but serving EU customers","No EU connection"]} placeholder="Select"/></div>
          {companyInfo.euPresence==="No EU connection"&&<div style={{marginTop:"14px",padding:"12px 16px",borderRadius:"8px",background:"#1C1917",border:"1px solid #78350F",fontSize:"13px",color:"#FBBF24"}}>⚠️ The EU AI Act has extraterritorial scope.</div>}
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:"20px"}}><Button onClick={goToStep1}>Continue →</Button></div></div>)}

        {/* ═══ STEP 1: SYSTEMS ═══ */}
        {step===1 && (<div className="fade-up"><div style={{marginBottom:"20px"}}><div style={{fontSize:"11px",fontWeight:600,color:"#06B6D4",letterSpacing:"0.1em",marginBottom:"6px",textTransform:"uppercase"}}>Step 2 of 4</div><h1 style={{fontSize:"clamp(22px,4vw,26px)",fontWeight:700,margin:"0 0 8px"}}>Select your AI systems</h1><p style={{fontSize:"14px",color:"#64748B",margin:0}}>Choose all AI systems your company uses or deploys.</p></div>
          <div className="sys-grid" style={{marginBottom:"16px"}}>{COMMON_AI_SYSTEMS.map(sys=>{const sel=selectedSystems.find(s=>s.name===sys.name);return(<div key={sys.name} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleSystem(sys);}}} onClick={()=>toggleSystem(sys)} className={`sys-card${sel?" card-hover":""}`} style={{padding:"12px 14px",borderRadius:"10px",cursor:"pointer",background:sel?"#111B2E":"#0D1424",border:`1px solid ${sel?"#6366F150":"#1E293B"}`,WebkitTapHighlightColor:"transparent"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:"10px"}}><div style={{flex:1,minWidth:0}}><div style={{fontSize:"13px",fontWeight:600,color:sel?"#E2E8F0":"#94A3B8",marginBottom:"2px"}}>{sys.name}</div><div style={{fontSize:"11px",color:"#475569"}}>{sys.desc}</div></div><div style={{width:"20px",height:"20px",borderRadius:"6px",flexShrink:0,border:`2px solid ${sel?"#6366F1":"#334155"}`,background:sel?"#6366F1":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"12px",color:"#fff"}}>{sel&&"✓"}</div></div><div style={{marginTop:"5px"}}><span style={{fontSize:"10px",padding:"2px 7px",borderRadius:"4px",background:"#111827",color:"#64748B"}}>{sys.category}</span></div></div>);})}</div>
          <div style={{display:"flex",gap:"8px",marginBottom:"20px"}}><input value={customSystemName} onChange={e=>setCustomSystemName(e.target.value)} placeholder="Add a custom AI system..." maxLength={100} onKeyDown={e=>e.key==="Enter"&&addCustomSystem()} style={{flex:1,padding:"12px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:"#E2E8F0",fontSize:"13px",outline:"none",fontFamily:"'DM Sans',sans-serif",minWidth:0}}/><Button onClick={addCustomSystem} variant="secondary" style={{padding:"12px 14px",flexShrink:0}}>+ Add</Button></div>
          {selectedSystems.length>0&&<div style={{padding:"10px 14px",borderRadius:"8px",background:!hasPaid&&selectedSystems.length>=DISCOVERY_SYSTEM_LIMIT?"#7F1D1D15":"#111827",border:!hasPaid&&selectedSystems.length>=DISCOVERY_SYSTEM_LIMIT?"1px solid #7F1D1D30":"1px solid transparent",marginBottom:"20px",fontSize:"13px",color:"#94A3B8"}}><strong style={{color:!hasPaid&&selectedSystems.length>=DISCOVERY_SYSTEM_LIMIT?"#F59E0B":"#06B6D4"}}>{selectedSystems.length}</strong>{!hasPaid ? ` / ${DISCOVERY_SYSTEM_LIMIT} systems (Discovery)` : " selected"}{!hasPaid&&selectedSystems.length>=DISCOVERY_SYSTEM_LIMIT&&<span style={{marginLeft:"8px",fontSize:"11px",color:"#F59E0B"}}>— upgrade to add more</span>}</div>}
          {error&&step===1&&<div style={{padding:"10px 14px",borderRadius:"8px",background:"#7F1D1D15",border:"1px solid #7F1D1D50",marginBottom:"14px",fontSize:"12px",color:"#F87171"}}>{error}</div>}
          <div className="step-buttons"><Button onClick={()=>{setError(null);setStep(0);Analytics.track("funnel_step_back",{from:1,to:0});}} variant="secondary">← Back</Button><Button onClick={goToStep2}>Continue →</Button></div></div>)}

        {/* ═══ STEP 2: DETAILS ═══ */}
        {step===2 && (<div className="fade-up"><div style={{marginBottom:"20px"}}><div style={{fontSize:"11px",fontWeight:600,color:"#06B6D4",letterSpacing:"0.1em",marginBottom:"6px",textTransform:"uppercase"}}>Step 3 of 4</div><h1 style={{fontSize:"clamp(22px,4vw,26px)",fontWeight:700,margin:"0 0 8px"}}>Describe each system</h1></div>
          {selectedSystems.map((sys,idx)=>(<div key={sys.name} className="fade-up" style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"clamp(14px,3vw,18px) clamp(16px,3vw,22px)",marginBottom:"14px",animationDelay:`${idx*0.08}s`}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px",flexWrap:"wrap",gap:"8px"}}><div><div style={{fontSize:"15px",fontWeight:600,color:"#E2E8F0"}}>{sys.name}</div><span style={{fontSize:"10px",padding:"2px 7px",borderRadius:"4px",background:"#111827",color:"#64748B"}}>{sys.category}</span></div><span style={{fontSize:"12px",color:"#475569"}}>{idx+1}/{selectedSystems.length}</span></div>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"5px",letterSpacing:"0.05em",textTransform:"uppercase"}}>How is this used?</label><textarea value={systemDetails[sys.name]?.purpose||""} onChange={e=>updateSD(sys.name,"purpose",e.target.value)} placeholder="Describe the use case..." rows={2} style={{width:"100%",padding:"10px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:"#E2E8F0",fontSize:"13px",outline:"none",resize:"vertical",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box"}}/></div>
            <Toggle label="Affects individuals' rights or safety" description="Hiring, credit, medical, services access" checked={systemDetails[sys.name]?.affectsRights||false} onChange={v=>updateSD(sys.name,"affectsRights",v)}/>
            <Toggle label="Makes autonomous decisions" description="Decides without human review or override" checked={systemDetails[sys.name]?.autonomousDecisions||false} onChange={v=>updateSD(sys.name,"autonomousDecisions",v)}/>
            <Toggle label="Processes personal/biometric data" description="Handles PII, facial data, voice prints, etc." checked={systemDetails[sys.name]?.usesPersonalData||false} onChange={v=>updateSD(sys.name,"usesPersonalData",v)}/>
            <Toggle label="Deployed in EU or serves EU users" description="Hosted in EU or outputs reach EU individuals" checked={systemDetails[sys.name]?.euDeployed!==false} onChange={v=>updateSD(sys.name,"euDeployed",v)}/>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"5px",letterSpacing:"0.05em",textTransform:"uppercase"}}>Provider / Vendor</label><input value={systemDetails[sys.name]?.provider||""} onChange={e=>updateSD(sys.name,"provider",e.target.value)} placeholder="e.g. Built in-house, OpenAI API, vendor name" style={{width:"100%",padding:"10px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:"#E2E8F0",fontSize:"13px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box"}} /></div>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"5px",letterSpacing:"0.05em",textTransform:"uppercase"}}>Data Sources</label><input value={systemDetails[sys.name]?.dataSources||""} onChange={e=>updateSD(sys.name,"dataSources",e.target.value)} placeholder="e.g. Customer emails, CVs, financial transactions, medical records" style={{width:"100%",padding:"10px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:"#E2E8F0",fontSize:"13px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box"}} /></div>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"5px",letterSpacing:"0.05em",textTransform:"uppercase"}}>Output Type</label><select value={systemDetails[sys.name]?.outputType||""} onChange={e=>updateSD(sys.name,"outputType",e.target.value)} style={{width:"100%",padding:"10px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:systemDetails[sys.name]?.outputType?"#E2E8F0":"#64748B",fontSize:"13px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box",cursor:"pointer"}}><option value="">Select output type</option><option value="Recommendations for human review">Recommendations for human review</option><option value="Automated decisions (no human review)">Automated decisions (no human review)</option><option value="Content generation">Content generation</option><option value="Risk scores / classifications">Risk scores / classifications</option><option value="Predictions / forecasts">Predictions / forecasts</option><option value="Other">Other</option></select></div>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"5px",letterSpacing:"0.05em",textTransform:"uppercase"}}>Scale of Impact</label><select value={systemDetails[sys.name]?.scaleOfImpact||""} onChange={e=>updateSD(sys.name,"scaleOfImpact",e.target.value)} style={{width:"100%",padding:"10px 14px",borderRadius:"8px",border:"1px solid #1E293B",background:"#0B1222",color:systemDetails[sys.name]?.scaleOfImpact?"#E2E8F0":"#64748B",fontSize:"13px",outline:"none",fontFamily:"'DM Sans',sans-serif",boxSizing:"border-box",cursor:"pointer"}}><option value="">How many people affected?</option><option value="< 100 people">&lt; 100 people</option><option value="100-1,000 people">100–1,000 people</option><option value="1,000-10,000 people">1,000–10,000 people</option><option value="10,000-100,000 people">10,000–100,000 people</option><option value="100,000+ people">100,000+ people</option></select></div>
            <div style={{marginBottom:"12px"}}><label style={{display:"block",fontSize:"12px",fontWeight:600,color:"#94A3B8",marginBottom:"8px",letterSpacing:"0.05em",textTransform:"uppercase"}}>Existing Safeguards</label>
{["Human review of outputs","Bias/fairness testing","Logging & audit trail","User can appeal/override","Regular accuracy monitoring"].map(sg=>{
  const checked = (systemDetails[sys.name]?.safeguards||[]).includes(sg);
  return <div key={sg} onClick={()=>{const cur=systemDetails[sys.name]?.safeguards||[];updateSD(sys.name,"safeguards",checked?cur.filter(s=>s!==sg):[...cur,sg]);}} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px",cursor:"pointer",fontSize:"12px",color:"#E2E8F0"}}>
    <div style={{width:"16px",height:"16px",borderRadius:"4px",border:`1px solid ${checked?"#06B6D4":"#334155"}`,background:checked?"#06B6D420":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"10px",color:"#06B6D4",flexShrink:0}}>{checked&&"✓"}</div>
    {sg}
  </div>;
})}</div></div>))}
          <div className="step-buttons" style={{marginTop:"20px"}}><Button onClick={()=>{setStep(1);Analytics.track("funnel_step_back",{from:2,to:1});}} variant="secondary">← Back</Button><Button onClick={()=>{setStep(3);Analytics.track("funnel_step_complete",{from:2,to:3,step_name:"system_details",duration_s:Analytics.getElapsed("step_2")});Analytics.startTimer("step_3");}}>Review →</Button></div></div>)}

        {/* ═══ STEP 3: REVIEW ═══ */}
        {step===3 && (<div className="fade-up"><div style={{marginBottom:"20px"}}><div style={{fontSize:"11px",fontWeight:600,color:"#06B6D4",letterSpacing:"0.1em",marginBottom:"6px",textTransform:"uppercase"}}>Step 4 of 4</div><h1 style={{fontSize:"clamp(22px,4vw,26px)",fontWeight:700,margin:"0 0 8px"}}>Review & analyze</h1></div>
          <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"clamp(14px,3vw,18px) clamp(16px,3vw,22px)",marginBottom:"14px"}}><div style={{fontSize:"16px",fontWeight:600,color:"#E2E8F0",marginBottom:"6px"}}>{companyInfo.name}</div><div style={{fontSize:"13px",color:"#94A3B8"}}>{companyInfo.industry} • {companyInfo.size}</div></div>
          <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"clamp(14px,3vw,18px) clamp(16px,3vw,22px)",marginBottom:"20px"}}><div style={{fontSize:"11px",color:"#64748B",marginBottom:"10px",textTransform:"uppercase"}}>{selectedSystems.length} AI Systems</div>{selectedSystems.map((sys,i)=>(<div key={sys.name} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<selectedSystems.length-1?"1px solid #111827":"none",flexWrap:"wrap",gap:"6px"}}><span style={{fontSize:"13px",fontWeight:500,color:"#E2E8F0"}}>{sys.name}</span><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{systemDetails[sys.name]?.affectsRights&&<span style={{fontSize:"9px",padding:"2px 6px",borderRadius:"4px",background:"#7F1D1D20",color:"#FBBF24"}}>Rights</span>}{systemDetails[sys.name]?.autonomousDecisions&&<span style={{fontSize:"9px",padding:"2px 6px",borderRadius:"4px",background:"#7F1D1D20",color:"#F87171"}}>Auto</span>}{systemDetails[sys.name]?.usesPersonalData&&<span style={{fontSize:"9px",padding:"2px 6px",borderRadius:"4px",background:"#1E3A5F20",color:"#60A5FA"}}>PII</span>}</div></div>))}</div>
          {error&&<div style={{padding:"14px 16px",borderRadius:"10px",background:"#7F1D1D15",border:"1px solid #7F1D1D50",marginBottom:"14px"}}><div style={{display:"flex",alignItems:"flex-start",gap:"10px"}}><span style={{fontSize:"18px",flexShrink:0}}>⚠️</span><div style={{flex:1}}><div style={{fontSize:"13px",color:"#F87171",fontWeight:600,marginBottom:"4px"}}>Analysis Failed</div><div style={{fontSize:"12px",color:"#F8717199",lineHeight:1.5}}>{error}</div></div></div><div style={{marginTop:"10px",display:"flex",gap:"8px"}}><Button onClick={runAnalysis} disabled={loading} style={{fontSize:"12px",padding:"8px 16px"}}>🔄 Retry Analysis</Button><Button onClick={()=>setError(null)} variant="secondary" style={{fontSize:"12px",padding:"8px 16px"}}>Dismiss</Button></div></div>}
          <div className="step-buttons"><Button onClick={()=>{setStep(2);Analytics.track("funnel_step_back",{from:3,to:2});}} variant="secondary">← Back</Button><Button onClick={runAnalysis} disabled={loading} style={loading?{cursor:"wait"}:{}}>{loading?<span aria-label="Analyzing" style={{display:"flex",alignItems:"center",gap:"8px"}}><span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid #fff3",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>Analyzing...</span>:"🛡 Run Analysis"}</Button></div>
          {loading&&<div style={{textAlign:"center",marginTop:"40px"}}>
            <div style={{fontSize:"48px",marginBottom:"20px",animation:"pulse 2s ease infinite"}}>🛡</div>
            <div style={{width:"200px",height:"3px",borderRadius:"2px",background:"#1E293B",margin:"0 auto 20px",overflow:"hidden",position:"relative"}}>
              <div style={{position:"absolute",top:0,left:0,height:"100%",width:"40%",borderRadius:"2px",background:"linear-gradient(90deg,#06B6D4,#6366F1)",animation:"loading-bar 2s ease-in-out infinite"}}/>
            </div>
            <div style={{fontSize:"14px",color:"#E2E8F0",fontWeight:500,marginBottom:"8px",minHeight:"20px",transition:"opacity 0.3s"}}>{LOADING_MESSAGES[loadingMsgIndex]}</div>
            <div style={{fontSize:"12px",color:"#475569",marginTop:"8px"}}>Analysing {selectedSystems.length} system{selectedSystems.length!==1?"s":""} — this takes 1–2 minutes for a thorough analysis</div>
          </div>}</div>)}

        {/* ═══ STEP 4: RESULTS ═══ */}
        {step===4 && results && (<div className="fade-up">
          <div style={{marginBottom:"24px",textAlign:"center"}}><div style={{fontSize:"11px",fontWeight:600,color:"#06B6D4",letterSpacing:"0.1em",marginBottom:"6px",textTransform:"uppercase"}}>Analysis Complete</div><h1 style={{fontSize:"clamp(22px,4vw,26px)",fontWeight:700,margin:"0 0 10px"}}>{companyInfo.name} — Readiness Report</h1></div>

          <SaveResultsPrompt isLoggedIn={isLoggedIn} saved={scanSaved} />

          {highRiskSystems.length > 0 && (
            <div className="dd-banner-flex" style={{ background: "linear-gradient(135deg, #8B5CF615, #6366F115)", border: "1px solid #8B5CF630", borderRadius: "10px", padding: "16px 20px", marginBottom: "16px" }}>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#E2E8F0" }}>{hasPaid ? "🔬" : "🔒"} {highRiskSystems.length} high-risk system{highRiskSystems.length > 1 ? "s" : ""} — Deep Dive {hasPaid ? "available" : "(Assessment)"}</div>
                <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: "2px" }}>{hasPaid ? "Generate preliminary Annex IV compliance documentation" : "Unlock deep analysis with the Assessment report"}</div>
              </div>
              <Button onClick={() => { if (!hasPaid) { requirePayment("deep_dive"); } else if (!isLoggedIn) { setLoginPromptAction("deep_dive"); setShowLoginPrompt(true); } else { setStep(5); Analytics.track("deep_dive_banner_click", { high_risk_count: highRiskSystems.length }); } }} variant="accent" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{hasPaid ? "Go to Deep Dive →" : "Unlock →"}</Button>
            </div>
          )}

          {/* ── PDF banner — gated behind payment + deep dive completion ── */}
          <div className="dd-banner-flex" style={{background:"linear-gradient(135deg,#06B6D415,#6366F115)",border:"1px solid #6366F130",borderRadius:"10px",padding:"14px 20px",marginBottom:"16px"}}>
            {!hasPaid ? (
              <><div><div style={{fontSize:"14px",fontWeight:600,color:"#E2E8F0"}}>🔒 Unlock full report{Object.keys(deepDiveResults).length > 0 ? " (includes deep dives)" : ""}</div><div style={{fontSize:"12px",color:"#64748B",marginTop:"2px"}}>Professional PDF with deep analysis — €199</div></div>
              <Button onClick={()=>requirePayment("pdf")} style={{whiteSpace:"nowrap",flexShrink:0}}>Unlock Report →</Button></>
            ) : !canDownloadPDF ? (
              <><div><div style={{fontSize:"14px",fontWeight:600,color:"#E2E8F0"}}>🔬 Complete {pendingDeepDives.length} deep dive{pendingDeepDives.length > 1 ? "s" : ""} to unlock your full report</div><div style={{fontSize:"12px",color:"#64748B",marginTop:"4px"}}>{pendingDeepDives.map(s=>s.name).join(", ")}</div></div>
              <Button onClick={()=>{if(!isLoggedIn){setLoginPromptAction("deep_dive");setShowLoginPrompt(true);}else{setStep(5);Analytics.track("deep_dive_banner_click",{pending_count:pendingDeepDives.length});}}} variant="accent" style={{whiteSpace:"nowrap",flexShrink:0}}>Go to Deep Dives →</Button></>
            ) : (
              <><div><div style={{fontSize:"14px",fontWeight:600,color:"#E2E8F0"}}>{pdfReady ? "✅" : "📄"} {pdfReady ? "PDF report ready" : "Download PDF report"}{Object.keys(deepDiveResults).length > 0 ? " (includes deep dives)" : ""}</div><div style={{fontSize:"12px",color:"#64748B",marginTop:"2px"}}>{pdfGenerating ? "Rendering your report — this takes a few seconds..." : pdfReady ? "Click to download again" : "For your board, DPO, or legal team"}</div></div>
              <Button onClick={()=>{if(pdfGenerating)return;openPDF(null);}} disabled={pdfGenerating} style={{whiteSpace:"nowrap",flexShrink:0}}>{pdfGenerating?<span style={{display:"flex",alignItems:"center",gap:"8px"}}><span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid #fff3",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>Generating...</span>:"📥 Download PDF"}</Button></>
            )}
          </div>

          <div className="results-top-grid" style={{marginBottom:"16px"}}>
            <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"18px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}><div style={{fontSize:"10px",color:"#64748B",marginBottom:"6px",textTransform:"uppercase"}}>Readiness</div><ScoreGauge score={results.overall_readiness_score}/></div>
            <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"12px",padding:"18px"}}><p style={{fontSize:"13px",color:"#E2E8F0",lineHeight:1.6,margin:"0 0 12px"}}>{results.overall_summary}</p><div style={{display:"flex",gap:"14px",fontSize:"12px",color:"#94A3B8",flexWrap:"wrap"}}>{results.estimated_compliance_cost&&<span>💰 <strong style={{color:"#F59E0B"}}>{results.estimated_compliance_cost}</strong></span>}{results.compliance_timeline&&<span>⏱ <strong style={{color:"#06B6D4"}}>{results.compliance_timeline}</strong></span>}</div></div>
          </div>

          <div className="risk-dist-row" style={{marginBottom:"16px"}}>{Object.entries(RISK_TIERS).map(([k,t])=>{const c=(results.systems||[]).filter(s=>s.risk_tier===k).length;return(<div key={k} style={{padding:"12px",borderRadius:"8px",background:c>0?t.color+"10":"#0D1424",border:`1px solid ${c>0?t.color+"30":"#1E293B"}`,textAlign:"center"}}><div style={{fontSize:"24px",fontWeight:700,color:c>0?t.color:"#334155"}}>{c}</div><div style={{fontSize:"10px",color:c>0?t.color:"#475569",fontWeight:600}}>{t.icon} {t.label}</div></div>);})}</div>

          {/* ── CHANGE v7: Lead capture for Discovery (free) users ── */}
          {!hasPaid && !leadCaptured && (
            <LeadCaptureCard
              dismissed={leadDismissed}
              onDismiss={() => { setLeadDismissed(true); Analytics.track("lead_capture_dismissed"); }}
              onSubmit={(email) => {
                setLeadCaptured(true);
                fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, source: "scanner_results", readiness_score: results?.overall_readiness_score, system_count: results?.systems?.length }) }).catch(() => {});
                Analytics.track("lead_captured", { source: "results_inline", readiness_score: results?.overall_readiness_score });
              }}
            />
          )}

          {[...(results.systems||[])].sort((a,b)=>(RISK_TIERS[a.risk_tier]?.order??9)-(RISK_TIERS[b.risk_tier]?.order??9)).map((sys,i)=>{
            const exp=expandedSystem===i; const hasDD = deepDiveResults[sys.name];
            return(<div key={i} className="fade-up card-hover" role="button" tabIndex={0} aria-expanded={exp} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setExpandedSystem(exp?null:i);if(!exp)Analytics.track("system_expanded",{system:sys.name,risk_tier:sys.risk_tier});}}} onClick={()=>{setExpandedSystem(exp?null:i);if(!exp)Analytics.track("system_expanded",{system:sys.name,risk_tier:sys.risk_tier});}} style={{background:"#0D1424",border:`1px solid ${hasDD?"#8B5CF630":"#1E293B"}`,borderRadius:"10px",padding:"14px clamp(12px,2vw,18px)",marginBottom:"8px",cursor:"pointer",animationDelay:`${i*0.06}s`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"8px"}}>
                <div style={{display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap",flex:1,minWidth:0}}><span style={{fontSize:"14px",fontWeight:600,color:"#E2E8F0"}}>{sys.name}</span><RiskBadge tier={sys.risk_tier}/>{hasDD&&<span style={{fontSize:"10px",padding:"2px 8px",borderRadius:"10px",background:"#8B5CF620",color:"#A78BFA",fontWeight:600}}>📋 Deep Dive</span>}</div>
                <div style={{display:"flex",alignItems:"center",gap:"8px",flexShrink:0}}><span style={{color:"#475569",fontSize:"14px",transform:exp?"rotate(180deg)":"rotate(0)",transition:"transform 0.2s"}}>▾</span></div>
              </div>
              {exp&&<div style={{marginTop:"12px",paddingTop:"12px",borderTop:"1px solid #111827"}} onClick={e=>e.stopPropagation()}>
                <p style={{fontSize:"12px",color:"#94A3B8",lineHeight:1.6,margin:"0 0 12px"}}>{sys.reasoning}</p>
                <div style={{fontSize:"11px",color:"#64748B",marginBottom:"10px"}}>Effort: <strong style={{color:sys.estimated_effort==="High"?"#EF4444":sys.estimated_effort==="Medium"?"#F59E0B":"#10B981"}}>{sys.estimated_effort}</strong> • {sys.deadline_relevance}</div>
                <div className="detail-2col">
                  <div><div style={{fontSize:"10px",fontWeight:700,color:"#94A3B8",textTransform:"uppercase",marginBottom:"5px"}}>Key Obligations</div>{(sys.key_obligations||[]).map((o,j)=><div key={j} style={{fontSize:"11px",color:"#CBD5E1",marginBottom:"3px"}}>• {o}</div>)}</div>
                  <div><div style={{fontSize:"10px",fontWeight:700,color:"#94A3B8",textTransform:"uppercase",marginBottom:"5px"}}>Priority Actions</div>{(sys.priority_actions||[]).map((a,j)=><div key={j} style={{fontSize:"11px",color:"#CBD5E1",marginBottom:"3px"}}>→ {a}</div>)}</div>
                </div>
                {/* ── Annex III Category ── */}
                {sys.annex_iii_category && (
                  <div style={{marginTop:"10px",padding:"8px 14px",borderRadius:"8px",background:"rgba(37,99,235,0.08)",border:"1px solid rgba(37,99,235,0.2)"}}>
                    <span style={{fontSize:"11px",fontWeight:600,color:"#60A5FA"}}>Annex III Category: </span>
                    <span style={{fontSize:"11px",color:"#93C5FD"}}>{sys.annex_iii_category}</span>
                  </div>
                )}
                {/* ── Compliance Gaps Table ── */}
                {sys.compliance_gaps?.length > 0 && typeof sys.compliance_gaps[0] === "object" && (
                  <div style={{marginTop:"10px"}}>
                    <div style={{fontSize:"10px",fontWeight:700,color:"#94A3B8",textTransform:"uppercase",marginBottom:"6px"}}>Compliance Gaps</div>
                    <div style={{border:"1px solid #1E293B",borderRadius:"8px",overflow:"hidden"}}>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 80px",background:"#111827",padding:"6px 10px",gap:"8px"}}>
                        <span style={{fontSize:"10px",fontWeight:600,color:"#64748B",textTransform:"uppercase"}}>Gap</span>
                        <span style={{fontSize:"10px",fontWeight:600,color:"#64748B",textTransform:"uppercase"}}>Requirement</span>
                        <span style={{fontSize:"10px",fontWeight:600,color:"#64748B",textTransform:"uppercase"}}>Effort</span>
                      </div>
                      {sys.compliance_gaps.map((g,j)=>(
                        <div key={j} style={{display:"grid",gridTemplateColumns:"1fr 1fr 80px",padding:"6px 10px",gap:"8px",borderTop:"1px solid #111827",background:j%2===0?"#0D1424":"#0B1222"}}>
                          <span style={{fontSize:"11px",color:"#E2E8F0"}}>{g.gap}</span>
                          <span style={{fontSize:"11px",color:"#94A3B8"}}>{g.requirement}</span>
                          <span style={{fontSize:"10px",fontWeight:600,color:g.effort==="High"?"#EF4444":g.effort==="Medium"?"#F59E0B":"#10B981"}}>{g.effort}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* ── Cost Breakdown ── */}
                {sys.cost_breakdown?.total && sys.cost_breakdown.total !== "Contact for estimate" && (
                  <div style={{marginTop:"10px",padding:"10px 14px",borderRadius:"8px",background:"rgba(245,158,11,0.06)",border:"1px solid rgba(245,158,11,0.15)"}}>
                    <div style={{fontSize:"10px",fontWeight:700,color:"#F59E0B",textTransform:"uppercase",marginBottom:"6px"}}>Estimated Compliance Cost</div>
                    <div style={{display:"flex",gap:"12px",flexWrap:"wrap",fontSize:"11px"}}>
                      {sys.cost_breakdown.documentation && <span style={{color:"#94A3B8"}}>Documentation: <strong style={{color:"#E2E8F0"}}>{sys.cost_breakdown.documentation}</strong></span>}
                      {sys.cost_breakdown.technical_measures && <span style={{color:"#94A3B8"}}>Technical: <strong style={{color:"#E2E8F0"}}>{sys.cost_breakdown.technical_measures}</strong></span>}
                      {sys.cost_breakdown.conformity_assessment && <span style={{color:"#94A3B8"}}>Conformity: <strong style={{color:"#E2E8F0"}}>{sys.cost_breakdown.conformity_assessment}</strong></span>}
                      <span style={{color:"#F59E0B",fontWeight:700}}>Total: {sys.cost_breakdown.total}</span>
                    </div>
                  </div>
                )}
                {(sys.risk_tier === "HIGH" || sys.risk_tier === "UNACCEPTABLE") && !hasDD && (
                  <div style={{ marginTop: "12px" }}>
                    <Button onClick={() => { if (!hasPaid) { requirePayment("deep_dive"); } else { startDeepDive(sys); } }} variant="accent" style={{ fontSize: "12px", padding: "10px 16px" }}>
                      {hasPaid
                        ? (sys.risk_tier === "UNACCEPTABLE" ? "Document Prohibition Compliance →" : "🔬 Run Annex IV Deep Dive")
                        : "🔒 Unlock Deep Dive"}
                    </Button>
                  </div>
                )}
              </div>}
            </div>);})}

          {/* ── Cross-System Risks ── */}
          {results.cross_system_risks?.length > 0 && (
            <div style={{background:"rgba(217,119,6,0.06)",border:"1px solid rgba(217,119,6,0.2)",borderRadius:"10px",padding:"18px",marginTop:"16px",marginBottom:"8px"}}>
              <div style={{fontSize:"10px",color:"#D97706",marginBottom:"10px",textTransform:"uppercase",fontWeight:700,letterSpacing:"0.05em"}}>Cross-System Risks</div>
              {results.cross_system_risks.map((risk,i)=>(
                <div key={i} style={{display:"flex",gap:"10px",marginBottom:"8px",alignItems:"flex-start"}}>
                  <span style={{width:"6px",height:"6px",borderRadius:"50%",background:"#D97706",flexShrink:0,marginTop:"6px"}}/>
                  <span style={{fontSize:"12px",color:"#FBBF24",lineHeight:1.5}}>{risk}</span>
                </div>
              ))}
            </div>
          )}

          {/* ── Compliance Roadmap ── */}
          {results.compliance_roadmap && (Object.values(results.compliance_roadmap).some(arr => arr?.length > 0)) && (
            <div style={{background:"#0D1424",border:"1px solid #1E293B",borderRadius:"10px",padding:"18px",marginTop:"8px",marginBottom:"8px"}}>
              <div style={{fontSize:"10px",color:"#06B6D4",marginBottom:"12px",textTransform:"uppercase",fontWeight:700,letterSpacing:"0.05em"}}>Compliance Roadmap</div>
              <div className="risk-dist-row">
                {[
                  {key:"immediate_actions",label:"Immediate (0-30 days)",color:"#EF4444"},
                  {key:"short_term",label:"Short-term (1-3 mo)",color:"#F59E0B"},
                  {key:"medium_term",label:"Medium-term (3-6 mo)",color:"#06B6D4"},
                  {key:"pre_deadline",label:"Pre-deadline",color:"#8B5CF6"},
                ].map(phase=>(
                  <div key={phase.key} style={{padding:"10px",borderRadius:"8px",background:"rgba(255,255,255,0.02)",border:`1px solid ${phase.color}20`}}>
                    <div style={{fontSize:"10px",fontWeight:700,color:phase.color,marginBottom:"8px",textTransform:"uppercase"}}>{phase.label}</div>
                    {(results.compliance_roadmap[phase.key]||[]).map((item,j)=>(
                      <div key={j} style={{fontSize:"11px",color:"#CBD5E1",marginBottom:"4px",paddingLeft:"8px",borderLeft:`2px solid ${phase.color}40`}}>{item}</div>
                    ))}
                    {(!results.compliance_roadmap[phase.key] || results.compliance_roadmap[phase.key].length === 0) && (
                      <div style={{fontSize:"11px",color:"#475569",fontStyle:"italic"}}>No items</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{background:"linear-gradient(135deg,#0D1424,#111B2E)",border:"1px solid #6366F120",borderRadius:"10px",padding:"18px",marginTop:"16px",marginBottom:"16px"}}>
            <div style={{fontSize:"10px",color:"#06B6D4",marginBottom:"10px",textTransform:"uppercase",fontWeight:600}}>Next Steps</div>
            {(results.recommended_first_steps||[]).map((s,i)=><div key={i} style={{display:"flex",gap:"10px",marginBottom:"8px"}}><div style={{width:"20px",height:"20px",borderRadius:"50%",flexShrink:0,background:i===0?"linear-gradient(135deg,#06B6D4,#6366F1)":"#1E293B",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"10px",fontWeight:700,color:i===0?"#fff":"#64748B"}}>{i+1}</div><span style={{fontSize:"13px",color:"#E2E8F0",lineHeight:1.5}}>{s}</span></div>)}
          </div>

          {/* ── Bottom PDF button — gated behind payment + deep dive completion ── */}
          <div style={{display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap"}}><Button onClick={()=>{if(pdfGenerating)return; if(!hasPaid){requirePayment("pdf");} else if(!canDownloadPDF){setStep(5);Analytics.track("deep_dive_banner_click",{pending_count:pendingDeepDives.length});} else {openPDF(null);}}} disabled={pdfGenerating}>{pdfGenerating?<span style={{display:"flex",alignItems:"center",gap:"8px"}}><span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid #fff3",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>Generating...</span>:!hasPaid?"🔒 Unlock Full Report — €199":!canDownloadPDF?`🔬 Complete ${pendingDeepDives.length} Deep Dive${pendingDeepDives.length>1?"s":""}…`:"📄 Download PDF"}</Button><Button onClick={()=>{setStep(0);setResults(null);setSelectedSystems([]);setSystemDetails({});setExpandedSystem(null);setDeepDiveResults({});setDeepDiveSystem(null);setLeadCaptured(false);setLeadDismissed(false);Analytics.track("new_scan_started",{previous_score:results?.overall_readiness_score});Analytics.startTimer("step_0");}} variant="secondary">New Scan</Button></div>
          <div style={{fontSize:"10px",color:"#475569",textAlign:"center",marginTop:"16px"}}>AI-generated. Not legal advice. Consult qualified counsel.</div>
        </div>)}

        {/* ═══ STEP 5: DEEP DIVE SYSTEM SELECT ═══ */}
        {step === 5 && (
          <div className="fade-up">
            <div style={{ marginBottom: "24px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, color: "#8B5CF6", letterSpacing: "0.1em", marginBottom: "6px", textTransform: "uppercase" }}>Annex IV Deep Dive</div>
              <h1 style={{ fontSize: "clamp(22px,4vw,26px)", fontWeight: 700, margin: "0 0 8px" }}>Select a high-risk system to analyze</h1>
              <p style={{ fontSize: "14px", color: "#64748B", margin: 0 }}>We'll ask detailed questions and generate preliminary Annex IV documentation.</p>
            </div>
            {highRiskSystems.map(sys => {
              const hasDD = deepDiveResults[sys.name];
              return (
                <div key={sys.name} className="card-hover" onClick={() => startDeepDive(sys)}
                  style={{ background: "#0D1424", border: `1px solid ${hasDD ? "#8B5CF630" : "#1E293B"}`, borderRadius: "10px", padding: "16px 20px", marginBottom: "10px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "15px", fontWeight: 600, color: "#E2E8F0" }}>{sys.name}</span>
                      <RiskBadge tier={sys.risk_tier} />
                      {hasDD && <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "10px", background: "#10B98120", color: "#10B981", fontWeight: 600 }}>✓ Complete</span>}
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748B", overflow: "hidden", textOverflow: "ellipsis" }}>{sys.reasoning?.substring(0, 120)}...</div>
                  </div>
                  <span style={{ fontSize: "18px", color: "#6366F1", flexShrink: 0 }}>→</span>
                </div>
              );
            })}
            <div style={{ marginTop: "20px" }}>
              <Button onClick={() => { setStep(4); Analytics.track("funnel_step_back", { from: 5, to: 4 }); }} variant="secondary">← Back to Dashboard</Button>
            </div>
          </div>
        )}

        {/* ═══ STEP 6: DEEP DIVE QUESTIONNAIRE ═══ */}
        {step === 6 && deepDiveSystem && (
          <div className="fade-up">
            <div style={{ marginBottom: "24px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, color: "#8B5CF6", letterSpacing: "0.1em", marginBottom: "6px", textTransform: "uppercase" }}>Annex IV Deep Dive</div>
              <h1 style={{ fontSize: "clamp(20px,4vw,24px)", fontWeight: 700, margin: "0 0 4px" }}>{deepDiveSystem.name}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <RiskBadge tier={deepDiveSystem.risk_tier} />
              </div>
              <p style={{ fontSize: "13px", color: "#64748B", margin: 0, lineHeight: 1.5 }}>
                Answer the questions below to generate preliminary Annex IV documentation. Fields marked with * are important for accuracy.
              </p>
            </div>

            <div style={{ padding: "12px 16px", borderRadius: "8px", background: "#111827", marginBottom: "20px", fontSize: "12px", color: "#94A3B8" }}>
              💡 <strong>Tip:</strong> Don't worry about perfection — gaps will be flagged in the analysis.
            </div>

            {ANNEX_IV_QUESTIONS.map((q, idx) => (
              <div key={q.id} className="fade-up" style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "clamp(14px,3vw,18px) clamp(16px,3vw,20px)", marginBottom: "12px", animationDelay: `${idx * 0.05}s` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0" }}>
                    {q.label} {q.required && <span style={{ color: "#EF4444" }}>*</span>}
                  </label>
                  <span style={{ fontSize: "10px", color: "#475569", flexShrink: 0 }}>§{idx + 1}</span>
                </div>
                <p style={{ fontSize: "12px", color: "#64748B", margin: "0 0 8px", lineHeight: 1.4 }}>{q.question}</p>
                <textarea
                  value={deepDiveAnswers[q.id] || ""}
                  onChange={e => setDeepDiveAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                  placeholder={q.placeholder}
                  aria-required={q.required || false}
                  rows={3}
                  maxLength={1000}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #1E293B", background: "#0B1222", color: "#E2E8F0", fontSize: "12px", outline: "none", resize: "vertical", fontFamily: "'DM Sans',sans-serif", boxSizing: "border-box", lineHeight: 1.5 }}
                  onFocus={e => e.target.style.borderColor = "#8B5CF6"}
                  onBlur={e => e.target.style.borderColor = "#1E293B"}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "4px" }}>
                  <span style={{ fontSize: "10px", color: (deepDiveAnswers[q.id] || "").length > 900 ? "#F59E0B" : "#475569", fontFamily: "'DM Sans',sans-serif" }}>
                    {(deepDiveAnswers[q.id] || "").length}/1000
                  </span>
                </div>
              </div>
            ))}

            {error && <div style={{ padding: "14px 16px", borderRadius: "10px", background: "#7F1D1D15", border: "1px solid #7F1D1D50", marginBottom: "14px" }}><div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}><span style={{ fontSize: "18px", flexShrink: 0 }}>⚠️</span><div style={{ flex: 1 }}><div style={{ fontSize: "13px", color: "#F87171", fontWeight: 600, marginBottom: "4px" }}>Deep Dive Failed</div><div style={{ fontSize: "12px", color: "#F8717199", lineHeight: 1.5 }}>{error}</div></div></div><div style={{ marginTop: "10px", display: "flex", gap: "8px" }}><Button onClick={runDeepDive} disabled={deepDiveLoading} style={{ fontSize: "12px", padding: "8px 16px" }}>🔄 Retry</Button><Button onClick={() => setError(null)} variant="secondary" style={{ fontSize: "12px", padding: "8px 16px" }}>Dismiss</Button></div></div>}

            <div className="step-buttons" style={{ marginTop: "20px" }}>
              <Button onClick={() => { setStep(5); Analytics.track("funnel_step_back", { from: 6, to: 5 }); }} variant="secondary">← Back</Button>
              <Button onClick={runDeepDive} disabled={deepDiveLoading} variant="accent">
                {deepDiveLoading ? <span style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ display: "inline-block", width: "14px", height: "14px", border: "2px solid #fff3", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Generating...</span> : "🔬 Generate Documentation"}
              </Button>
            </div>
            {deepDiveLoading && <div style={{ textAlign: "center", marginTop: "24px", animation: "pulse 2s ease infinite" }}><div style={{ fontSize: "13px", color: "#8B5CF6" }}>Analyzing against Annex IV requirements...</div><div style={{ fontSize: "11px", color: "#475569", marginTop: "6px" }}>This typically takes 20–40 seconds</div></div>}
          </div>
        )}

        {/* ═══ STEP 7: DEEP DIVE RESULTS ═══ */}
        {step === 7 && deepDiveSystem && deepDiveResults[deepDiveSystem.name] && (() => {
          const dd = deepDiveResults[deepDiveSystem.name];
          const gradeColor = dd.compliance_grade === "A" ? "#10B981" : dd.compliance_grade === "B" ? "#06B6D4" : dd.compliance_grade === "C" ? "#F59E0B" : "#EF4444";
          return (
            <div className="fade-up">
              <div style={{ marginBottom: "24px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "#8B5CF6", letterSpacing: "0.1em", marginBottom: "6px", textTransform: "uppercase" }}>Annex IV Deep Dive — Results</div>
                <h1 style={{ fontSize: "clamp(20px,4vw,24px)", fontWeight: 700, margin: "0 0 8px" }}>{deepDiveSystem.name}</h1>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <RiskBadge tier={deepDiveSystem.risk_tier} />
                </div>
              </div>

              {/* ── Executive Summary ── */}
              {dd.executive_summary && (
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "16px 20px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, color: "#8B5CF6", textTransform: "uppercase", marginBottom: "8px" }}>Executive Summary</div>
                  <p style={{ fontSize: "12px", color: "#CBD5E1", lineHeight: 1.7, margin: 0 }}>{dd.executive_summary}</p>
                </div>
              )}

              <div className="dd-score-grid" style={{ marginBottom: "20px" }}>
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "16px", textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#64748B", marginBottom: "4px", textTransform: "uppercase" }}>Doc Score</div>
                  <div style={{ fontSize: "32px", fontWeight: 700, color: gradeColor }}>{dd.compliance_score}<span style={{ fontSize: "14px", color: "#64748B" }}>/100</span></div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: gradeColor }}>Grade {dd.compliance_grade}</div>
                </div>
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "16px", textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#64748B", marginBottom: "4px", textTransform: "uppercase" }}>Time to Ready</div>
                  <div style={{ fontSize: "32px", fontWeight: 700, color: "#06B6D4" }}>{dd.conformity_readiness?.estimated_weeks_to_ready || "?"}<span style={{ fontSize: "14px", color: "#64748B" }}> wks</span></div>
                  <div style={{ fontSize: "10px", color: "#64748B", marginTop: "4px" }}>{dd.conformity_readiness?.critical_path_items?.length || 0} critical items</div>
                </div>
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "16px", textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#64748B", marginBottom: "4px", textTransform: "uppercase" }}>Risk Mitigation</div>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: dd.risk_management_assessment?.mitigation_adequacy === "Adequate" ? "#10B981" : dd.risk_management_assessment?.mitigation_adequacy === "Partial" ? "#F59E0B" : "#EF4444", marginTop: "8px" }}>
                    {dd.risk_management_assessment?.mitigation_adequacy || "Unknown"}
                  </div>
                </div>
              </div>

              {/* ── Regulatory Risk Score Breakdown ── */}
              {dd.regulatory_risk_score?.breakdown && (
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "16px 20px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, color: "#8B5CF6", textTransform: "uppercase", marginBottom: "4px" }}>
                    Regulatory Risk Score: <span style={{ fontSize: "18px", color: "#E2E8F0" }}>{dd.regulatory_risk_score.score || 0}</span><span style={{ fontSize: "10px", color: "#64748B" }}>/100</span>
                  </div>
                  <div style={{ marginTop: "10px" }}>
                    {["documentation","technical_measures","organizational_measures","data_governance"].map(dim => {
                      const val = dd.regulatory_risk_score.breakdown[dim] || 0;
                      const label = dim.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
                      const barColor = val >= 70 ? "#10B981" : val >= 40 ? "#F59E0B" : "#EF4444";
                      return (
                        <div key={dim} style={{ marginBottom: "8px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "3px" }}>
                            <span style={{ color: "#94A3B8" }}>{label}</span>
                            <span style={{ fontWeight: 600, color: barColor }}>{val}/100</span>
                          </div>
                          <div style={{ height: "6px", background: "#1E293B", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${val}%`, background: barColor, borderRadius: "3px", transition: "width 1s ease" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ fontSize: "11px", color: "#8B5CF6", fontWeight: 600, textTransform: "uppercase", marginBottom: "10px", letterSpacing: "0.05em" }}>Annex IV Documentation Sections</div>
              {(dd.annex_iv_sections || []).map((sec, i) => (
                <div key={i} className="fade-up" style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "clamp(12px,2vw,16px) clamp(14px,3vw,20px)", marginBottom: "10px", animationDelay: `${i * 0.06}s` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "6px" }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0" }}>§{sec.section_number} {sec.title}{sec.completeness_pct !== undefined ? <span style={{ fontSize: "10px", color: "#64748B", fontWeight: 400, marginLeft: "8px" }}>({sec.completeness_pct}%)</span> : null}</div>
                    <span style={{ fontSize: "10px", padding: "3px 10px", borderRadius: "10px", fontWeight: 600, background: sec.status_color === "green" ? "#10B98120" : sec.status_color === "amber" ? "#F59E0B20" : "#EF444420", color: sec.status_color === "green" ? "#10B981" : sec.status_color === "amber" ? "#F59E0B" : "#EF4444" }}>
                      {sec.status}
                    </span>
                  </div>
                  {/* Completeness bar */}
                  {sec.completeness_pct !== undefined && (
                    <div style={{ marginBottom: "8px" }}>
                      <div style={{ height: "4px", background: "#1E293B", borderRadius: "2px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${sec.completeness_pct}%`, background: sec.completeness_pct >= 70 ? "#10B981" : sec.completeness_pct >= 40 ? "#F59E0B" : "#EF4444", borderRadius: "2px", transition: "width 1s ease" }} />
                      </div>
                    </div>
                  )}
                  <p style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.5, margin: "0 0 10px" }}>{sec.content_summary}</p>
                  {sec.template_text && (
                    <div style={{ background: "#0B1222", borderLeft: "3px solid #6366F1", padding: "12px 16px", borderRadius: "0 6px 6px 0", marginBottom: "10px" }}>
                      <div style={{ fontSize: "10px", color: "#6366F1", fontWeight: 600, marginBottom: "4px", textTransform: "uppercase" }}>Draft Template Text</div>
                      <p style={{ fontSize: "12px", color: "#CBD5E1", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{sec.template_text}</p>
                    </div>
                  )}
                  {sec.gaps?.length > 0 && (
                    <div style={{ fontSize: "11px", color: "#EF4444", marginTop: "6px" }}>
                      Gaps: {sec.gaps.join(" | ")}
                    </div>
                  )}
                  {sec.conformity_notes && (
                    <div style={{ fontSize: "11px", color: "#8B5CF6", marginTop: "4px" }}>
                      Conformity notes: {sec.conformity_notes}
                    </div>
                  )}
                  {/* Action Items table */}
                  {sec.action_items?.length > 0 && (
                    <div style={{ marginTop: "8px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", marginBottom: "4px" }}>Action Items</div>
                      <div style={{ border: "1px solid #1E293B", borderRadius: "6px", overflow: "hidden" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 80px 60px", background: "#111827", padding: "4px 8px", gap: "6px" }}>
                          <span style={{ fontSize: "9px", fontWeight: 600, color: "#64748B", textTransform: "uppercase" }}>Task</span>
                          <span style={{ fontSize: "9px", fontWeight: 600, color: "#64748B", textTransform: "uppercase" }}>Responsible</span>
                          <span style={{ fontSize: "9px", fontWeight: 600, color: "#64748B", textTransform: "uppercase" }}>Deadline</span>
                          <span style={{ fontSize: "9px", fontWeight: 600, color: "#64748B", textTransform: "uppercase" }}>Effort</span>
                        </div>
                        {sec.action_items.map((ai, aii) => (
                          <div key={aii} style={{ display: "grid", gridTemplateColumns: "1fr 100px 80px 60px", padding: "4px 8px", gap: "6px", borderTop: "1px solid #111827", background: aii % 2 === 0 ? "#0D1424" : "#0B1222" }}>
                            <span style={{ fontSize: "10px", color: "#CBD5E1" }}>{ai.task}</span>
                            <span style={{ fontSize: "10px", color: "#94A3B8" }}>{ai.responsible}</span>
                            <span style={{ fontSize: "10px", color: "#94A3B8" }}>{ai.deadline}</span>
                            <span style={{ fontSize: "10px", fontWeight: 600, color: ai.effort === "High" ? "#EF4444" : ai.effort === "Medium" ? "#F59E0B" : "#10B981" }}>{ai.effort}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Evidence Checklist */}
                  {sec.evidence_checklist?.length > 0 && (
                    <div style={{ marginTop: "6px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", marginBottom: "4px" }}>Evidence Checklist</div>
                      {sec.evidence_checklist.map((ec, eci) => (
                        <div key={eci} style={{ fontSize: "10px", marginBottom: "2px", display: "flex", gap: "6px", alignItems: "center" }}>
                          <span style={{ color: ec.status === "Available" || ec.status === "Complete" ? "#10B981" : ec.status === "Partial" ? "#F59E0B" : "#EF4444", fontWeight: 600, flexShrink: 0 }}>
                            [{ec.status === "Available" || ec.status === "Complete" ? "DONE" : ec.status === "Partial" ? "WIP" : "TODO"}]
                          </span>
                          <span style={{ color: "#CBD5E1" }}>{ec.document}</span>
                          <span style={{ color: "#64748B" }}>({ec.criticality})</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.recommended_evidence?.length > 0 && !sec.evidence_checklist?.length && (
                    <div style={{ fontSize: "11px", color: "#64748B", marginTop: "4px" }}>
                      Evidence needed: {sec.recommended_evidence.join(", ")}
                    </div>
                  )}
                </div>
              ))}

              <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "clamp(14px,2vw,18px) clamp(16px,3vw,20px)", marginBottom: "16px", marginTop: "16px" }}>
                <div style={{ fontSize: "11px", color: "#8B5CF6", fontWeight: 600, textTransform: "uppercase", marginBottom: "12px" }}>Documentation Checklist</div>
                {(dd.documentation_checklist || []).map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: i < (dd.documentation_checklist?.length || 0) - 1 ? "1px solid #111827" : "none" }}>
                    <span style={{ fontSize: "14px", flexShrink: 0 }}>{item.status === "Complete" ? "✅" : item.status === "In Progress" ? "🔄" : "❌"}</span>
                    <span style={{ flex: 1, fontSize: "12px", color: "#E2E8F0", minWidth: 0 }}>{item.item}</span>
                    <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "10px", fontWeight: 600, flexShrink: 0, background: item.priority === "Critical" ? "#EF444420" : item.priority === "High" ? "#F59E0B20" : "#1E293B", color: item.priority === "Critical" ? "#EF4444" : item.priority === "High" ? "#F59E0B" : "#94A3B8" }}>{item.priority}</span>
                  </div>
                ))}
              </div>

              {dd.fundamental_rights_impact && (
                <div style={{ background: "#0D1424", border: "1px solid #1E293B", borderRadius: "10px", padding: "clamp(14px,2vw,18px) clamp(16px,3vw,20px)", marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", color: "#F59E0B", fontWeight: 600, textTransform: "uppercase", marginBottom: "8px" }}>Fundamental Rights Impact</div>
                  <div style={{ fontSize: "12px", color: "#94A3B8", marginBottom: "8px" }}>Impact Level: <strong style={{ color: dd.fundamental_rights_impact.impact_level === "High" ? "#EF4444" : dd.fundamental_rights_impact.impact_level === "Medium" ? "#F59E0B" : "#10B981" }}>{dd.fundamental_rights_impact.impact_level}</strong></div>
                  <p style={{ fontSize: "12px", color: "#CBD5E1", lineHeight: 1.5, margin: "0 0 8px" }}>{dd.fundamental_rights_impact.assessment_summary}</p>
                  <div style={{ fontSize: "11px", color: "#64748B" }}>Affected rights: {(dd.fundamental_rights_impact.affected_rights || []).join(" • ")}</div>
                </div>
              )}

              {dd.next_steps?.length > 0 && (
                <div style={{ background: "linear-gradient(135deg, #0D1424, #111B2E)", border: "1px solid #8B5CF620", borderRadius: "10px", padding: "18px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", color: "#8B5CF6", marginBottom: "10px", textTransform: "uppercase", fontWeight: 600 }}>Next Steps for This System</div>
                  {dd.next_steps.map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: "10px", marginBottom: "6px" }}>
                      <div style={{ width: "20px", height: "20px", borderRadius: "50%", flexShrink: 0, background: i === 0 ? "#8B5CF6" : "#1E293B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700, color: i === 0 ? "#fff" : "#64748B" }}>{i + 1}</div>
                      <span style={{ fontSize: "12px", color: "#E2E8F0", lineHeight: 1.5 }}>{s}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "20px", flexWrap: "wrap" }}>
                <Button onClick={() => { setStep(5); Analytics.track("deep_dive_analyze_another"); }} variant="accent">Analyze Another System</Button>
                <Button onClick={() => { setStep(4); Analytics.track("deep_dive_back_to_dashboard"); }} variant="secondary">← Back to Dashboard</Button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

export default function ScannerPage() {
  return (
    <ScannerErrorBoundary>
      <VigilAI />
    </ScannerErrorBoundary>
  );
}
