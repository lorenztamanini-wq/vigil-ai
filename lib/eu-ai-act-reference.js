// EU AI Act (Regulation (EU) 2024/1689) — Key Reference Data
// Used by classify and deep-dive prompts for accurate, consistent references.

export const EU_AI_ACT = {
  DEADLINES: [
    { date: "2025-02-02", title: "Prohibited AI practices ban enters force", articles: "Art. 5", description: "All AI systems falling under Article 5 prohibited practices must be discontinued." },
    { date: "2025-08-02", title: "General-purpose AI model obligations", articles: "Art. 51-56", description: "Providers of GPAI models must comply with transparency and documentation requirements." },
    { date: "2026-08-02", title: "High-risk AI system obligations", articles: "Art. 6-49, Annex III", description: "Full compliance required for high-risk AI systems: conformity assessments, technical documentation, post-market monitoring." },
    { date: "2027-08-02", title: "Remaining provisions apply", articles: "Art. 50 et al.", description: "All remaining obligations including transparency requirements for limited-risk systems." },
  ],

  ANNEX_III_CATEGORIES: [
    { number: 1, title: "Biometrics", description: "Remote biometric identification systems (excluding verification)", articles: "Annex III §1" },
    { number: 2, title: "Critical infrastructure", description: "AI as safety components in management/operation of critical digital/physical infrastructure", articles: "Annex III §2" },
    { number: 3, title: "Education and vocational training", description: "Determining access, admission, assessment, or monitoring of students", articles: "Annex III §3" },
    { number: 4, title: "Employment and workers management", description: "Recruitment, selection, HR decisions, task allocation, monitoring, evaluation, termination", articles: "Annex III §4" },
    { number: 5, title: "Essential services", description: "Creditworthiness assessment, credit scoring, risk assessment in life/health insurance, evaluation of eligibility for public benefits", articles: "Annex III §5" },
    { number: 6, title: "Law enforcement", description: "Individual risk assessment, polygraphs, evidence reliability, profiling in criminal investigations", articles: "Annex III §6" },
    { number: 7, title: "Migration, asylum and border control", description: "Risk assessment, document authenticity, residence permit applications", articles: "Annex III §7" },
    { number: 8, title: "Administration of justice", description: "Assistance in researching/interpreting facts and law, applying law to facts", articles: "Annex III §8" },
  ],

  PROHIBITED_PRACTICES: [
    { letter: "a", title: "Subliminal manipulation", description: "AI that deploys subliminal techniques to materially distort behavior, causing significant harm" },
    { letter: "b", title: "Vulnerability exploitation", description: "AI exploiting vulnerabilities due to age, disability, or social/economic situation" },
    { letter: "c", title: "Social scoring", description: "Evaluation of natural persons based on social behavior leading to detrimental treatment" },
    { letter: "d", title: "Real-time remote biometric ID", description: "Real-time remote biometric identification in publicly accessible spaces for law enforcement" },
    { letter: "e", title: "Untargeted facial scraping", description: "Creating facial recognition databases through untargeted scraping from internet/CCTV" },
    { letter: "f", title: "Emotion recognition at work/school", description: "Inferring emotions in workplace and educational institutions (except medical/safety)" },
    { letter: "g", title: "Biometric categorization", description: "Categorizing persons based on biometric data to infer race, political opinions, religion, sexual orientation" },
    { letter: "h", title: "Predictive policing", description: "Individual risk assessments predicting criminal offence based solely on profiling or personality traits" },
  ],

  FINES: {
    prohibited: { amount: "\u20AC35,000,000", percentage: "7%", description: "Violations of prohibited AI practices (Art. 5)" },
    high_risk: { amount: "\u20AC15,000,000", percentage: "3%", description: "Non-compliance with high-risk AI obligations" },
    other: { amount: "\u20AC7,500,000", percentage: "1.5%", description: "Other violations including providing incorrect information" },
    sme_reduction: "For SMEs and startups, the lower of the fixed amount or percentage applies",
  },

  HIGH_RISK_REQUIREMENTS: [
    { article: "Art. 9", title: "Risk management system", description: "Continuous iterative risk management throughout the AI system lifecycle" },
    { article: "Art. 10", title: "Data and data governance", description: "Training, validation and testing data sets meeting quality criteria" },
    { article: "Art. 11", title: "Technical documentation", description: "Drawn up before system is placed on market, kept up to date (Annex IV)" },
    { article: "Art. 12", title: "Record-keeping", description: "Automatic recording of events (logs) throughout system lifetime" },
    { article: "Art. 13", title: "Transparency", description: "Designed to allow deployers to interpret output and use appropriately" },
    { article: "Art. 14", title: "Human oversight", description: "Designed to be effectively overseen by natural persons" },
    { article: "Art. 15", title: "Accuracy, robustness, cybersecurity", description: "Appropriate level of accuracy, robustness and cybersecurity" },
    { article: "Art. 17", title: "Quality management system", description: "Documented quality management system" },
    { article: "Art. 43", title: "Conformity assessment", description: "Third-party or self-assessment depending on system type" },
    { article: "Art. 47", title: "EU declaration of conformity", description: "Written declaration that requirements have been met" },
    { article: "Art. 49", title: "Registration", description: "Registration in EU database before placing on market" },
  ],
};
