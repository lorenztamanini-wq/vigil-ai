import Landing from "@/components/Landing";

export const metadata = {
  title: "Vigil AI — EU AI Act Compliance Scanner | Free Risk Assessment",
  description: "EU AI Act compliance scanner for mid-market companies. Classify your AI systems in 5 minutes — free. Full Annex IV assessment report for €199. Deadline: August 2, 2026.",
  alternates: { canonical: "https://www.vigilaiact.com" },
};

// FAQ JSON-LD — matches the visible FAQ accordion in components/Landing.jsx.
// Keep this in sync with the FAQ data array in Landing.jsx to avoid
// Google flagging "structured data not matching visible content".
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is this AI output legally reliable?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vigil AI gives you a structured starting point using the same analytical framework that compliance consultants apply — article-by-article risk assessment against the EU AI Act text. All output is clearly marked as preliminary and should be reviewed by qualified legal counsel before regulatory submission. Think of it as your first €30,000 of consulting work, done in minutes. The responsibility for final compliance decisions remains with your organisation.",
      },
    },
    {
      "@type": "Question",
      name: "Does the EU AI Act apply to my company?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If you develop, deploy, or use AI systems within the EU — or if your AI system's outputs affect people in the EU — the Act very likely applies. It has extraterritorial scope similar to GDPR. This includes non-EU companies serving EU markets.",
      },
    },
    {
      "@type": "Question",
      name: "What counts as an 'AI system' under the Act?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The definition is broad: any machine-based system that generates outputs like predictions, recommendations, decisions, or content that can influence its environment. This includes LLMs, chatbots, ML models, recommendation engines, automated decision systems, and even some rule-based systems.",
      },
    },
    {
      "@type": "Question",
      name: "What are the actual penalties?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Up to €35M or 7% of global annual revenue for prohibited AI practices. Up to €15M or 3% for non-compliance with other requirements. Up to €7.5M or 1% for providing misleading information. For SMEs, these are capped proportionally.",
      },
    },
    {
      "@type": "Question",
      name: "When do I need to comply?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Prohibited practices and AI literacy: already in effect (Feb 2025). General-purpose AI models: August 2025. High-risk AI systems: August 2, 2026. Some existing high-risk systems in regulated areas: August 2027.",
      },
    },
    {
      "@type": "Question",
      name: "What does the free scan actually include?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The free Discovery scan gives you a full risk classification of all your AI systems against the Act's four-tier framework, citing specific articles. You'll see your readiness score, a risk distribution breakdown, and a prioritized list of what to address first. To download a professional PDF report, run Annex IV deep dives, or get full documentation checklists, upgrade to the Assessment report for a one-time €199.",
      },
    },
    {
      "@type": "Question",
      name: "Why does the Assessment report cost €199?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Compliance consultants charge €50,000+ for what our AI generates in minutes: a professional PDF report with per-system risk analysis, Annex IV preliminary documentation, compliance cost estimates, and a full action plan. €199 is a fraction of the cost — and a fraction of the fines you'd face without it.",
      },
    },
    {
      "@type": "Question",
      name: "Are the scan results confidential?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. We don't store your data between sessions. Your scan results exist only in your browser and, if you purchase the Assessment, the PDF you download. We're building the paid product with enterprise-grade security — SOC 2 Type II is on our roadmap.",
      },
    },
    {
      "@type": "Question",
      name: "I already have a DPO. Why do I need this?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "DPOs are experts in data protection, not necessarily AI governance. The AI Act introduces entirely new concepts — risk classification, conformity assessments, technical documentation — that go well beyond GDPR. Vigil gives your DPO the tools to handle AI compliance without becoming an AI Act lawyer.",
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Landing />
    </>
  );
}
