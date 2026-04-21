---
title: "EU AI Act Compliance Checklist: 40 Items Before August 2, 2026"
slug: eu-ai-act-compliance-checklist
primary_keyword: EU AI Act compliance checklist
secondary_keywords: [EU AI Act deadline, how to comply with EU AI Act, AI Act checklist]
meta_description: "A 40-point EU AI Act compliance checklist, organised by role (DPO, CTO, Head of Compliance). Free, actionable, ready before the August 2, 2026 deadline."
author: Vigil AI Research Team
date: 2026-05-06
target_word_count: 2000
canonical_url: https://vigilaiact.com/blog/eu-ai-act-compliance-checklist
---

# EU AI Act Compliance Checklist: 40 Items Before August 2, 2026

You have **103 days** (as of April 2026) until the bulk of the EU AI Act obligations on high-risk AI systems apply. This **EU AI Act compliance checklist** gives you 40 concrete items to work through, split by role so you know what the DPO owns, what engineering owns, and what compliance owns. No legal jargon, no filler.

> **TL;DR:**
> - 40 items across 5 phases: inventory → classification → documentation → controls → monitoring
> - Split by role: DPO, CTO / engineering lead, Head of Compliance
> - Based on Regulation (EU) 2024/1689 (the AI Act)
> - Free, no email gate, no sales call
>
> Prefer an automated first pass? [Run our free scanner →](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=checklist)

---

## Key dates — what applies when

Pin this to your project plan. Source: Articles 113 and 111 of Regulation (EU) 2024/1689.

| Date | What applies |
|---|---|
| **Aug 1, 2024** | AI Act entered into force |
| **Feb 2, 2025** | Prohibited AI practices (Article 5) applied |
| **Aug 2, 2025** | GPAI model provider obligations applied (Articles 53-55) |
| **Aug 2, 2026** | **Most obligations on high-risk AI systems apply** (this is your deadline) |
| **Aug 2, 2027** | Obligations for high-risk AI embedded in products covered by Annex I harmonisation law apply |

If your system is high-risk and you intend to place it on the EU market or put it into service after 2 August 2026, **all of Chapter III (Articles 6-49) applies**. That includes risk management, data governance, technical documentation (Annex IV), record-keeping, transparency, human oversight, accuracy, robustness, and cybersecurity.

---

## How to use this checklist

Three ways:

1. **Copy it into a Notion / Linear / Jira board.** Assign each item to a role. Track weekly.
2. **Run through it once, mark "N/A" on items that don't apply**, then focus on the "Yes, need to do" items.
3. **Use it as a briefing doc** when hiring a compliance consultant or briefing internal legal — shows exactly where you are and where you need help.

The checklist is organised **by phase** (1 through 5). Within each phase, items are **tagged by role**:

- **[DPO]** — Data Protection Officer / Head of Privacy
- **[ENG]** — CTO / Head of Engineering / ML lead
- **[COMP]** — Head of Compliance / Chief Compliance Officer / Legal Counsel

---

## Phase 1 — Inventory (Week 1-2)

You can't comply if you don't know what you're compliant about. Start here.

- [ ] **1. [COMP]** List every vendor AI tool in use across the company (ChatGPT, Copilot, Claude, vertical SaaS with AI features, etc.). Include seat counts.
- [ ] **2. [COMP]** List every in-house AI system (models you trained, fine-tuned, or integrated), including prototypes shipped to production.
- [ ] **3. [ENG]** For each in-house system, document: intended purpose, model type (or "rule-based"), training data source, deployment status (prod, staging, prototype).
- [ ] **4. [DPO]** Map which AI systems process personal data. Cross-reference with your GDPR Article 30 record of processing activities.
- [ ] **5. [COMP]** Identify who "owns" each AI system internally — every system needs one accountable person.
- [ ] **6. [ENG]** Classify each system as either: _provider_ (you make/modify and place on market), _deployer_ (you use someone else's system), or _both_.
- [ ] **7. [COMP]** Flag any AI system deployed in or intended for the EU market. Non-EU systems may still be in scope under Article 2 extraterritoriality.
- [ ] **8. [COMP]** Record a single source of truth for this inventory — tabular, owned by one person, updated weekly.

**Fast track:** Vigil AI's [free scanner](https://vigilaiact.com/scanner?utm_campaign=checklist-phase1) walks you through inventory + classification for up to 3 systems in 5 minutes.

---

## Phase 2 — Classification (Week 2-3)

For every system in inventory, answer: is it prohibited, high-risk, limited-risk, or minimal-risk?

- [ ] **9. [COMP]** Screen each system against Article 5 (prohibited practices): social scoring by public authorities, real-time biometric identification in public for law enforcement, manipulative AI exploiting vulnerabilities, emotion recognition in workplace/education, predictive policing based solely on profiling. If any system falls here, **stop using it immediately**.
- [ ] **10. [COMP]** Apply Article 6(1) safety-component test: is the system a safety component of a product covered by Annex I harmonisation legislation (medical devices, toys, machinery, automotive, etc.)? If yes → high-risk.
- [ ] **11. [COMP]** Apply Article 6(2) Annex III test: does the system fall within one of the 8 high-risk use cases? (biometrics, critical infrastructure, education, employment, essential services, law enforcement, migration, justice).
- [ ] **12. [COMP]** Apply Article 6(3) exemption: an Annex III system may not be high-risk if it performs narrow procedural tasks, improves a previously completed human activity, detects deviation from decision patterns, or performs preparatory tasks. Document the exemption claim carefully — regulators will scrutinise.
- [ ] **13. [COMP]** For remaining systems, check Article 50 transparency obligations (limited-risk: chatbots, deepfakes, emotion recognition, biometric categorisation, content generation must be disclosed).
- [ ] **14. [COMP]** Tag each system with its final classification tier.
- [ ] **15. [COMP]** Get sign-off on classifications from Legal Counsel before treating as final.

**Common mistake:** assuming a system is limited-risk because "we're not doing anything risky." The Annex III test is use-case based, not intent-based. A CV screening tool is high-risk even if you only intend to use it as a filter.

---

## Phase 3 — Documentation (Week 3-8)

For high-risk systems (provider role), you produce Annex IV technical documentation. For deployer role, different (lighter) obligations apply.

### As a provider of a high-risk AI system

- [ ] **16. [ENG + COMP]** Produce Annex IV technical documentation covering all 10 required sections. Use our [Annex IV template](https://vigilaiact.com/blog/annex-iv-documentation-template) as the starting structure.
- [ ] **17. [ENG]** Document the risk management system per Article 9 (continuous iterative process across lifecycle).
- [ ] **18. [ENG]** Document data governance per Article 10: training data provenance, quality criteria, bias examination, demographic disaggregation.
- [ ] **19. [ENG]** Document accuracy, robustness, and cybersecurity measures per Article 15.
- [ ] **20. [COMP]** Prepare the EU declaration of conformity (Article 47) — ready to sign after documentation review.
- [ ] **21. [ENG]** Register the system in the EU database (Article 49, for Annex III high-risk systems).
- [ ] **22. [COMP]** Prepare instructions for use (Article 13) for the deployer.

### As a deployer of a high-risk AI system

- [ ] **23. [COMP]** Read the provider's instructions for use. Assign technical and human oversight measures accordingly.
- [ ] **24. [ENG]** Ensure input data is relevant and representative (Article 26(4)).
- [ ] **25. [DPO]** If the deployment involves personal data, conduct a Data Protection Impact Assessment (DPIA) under GDPR Article 35 in addition to AI Act obligations.
- [ ] **26. [COMP]** Conduct a Fundamental Rights Impact Assessment (Article 27) if the deployer is a public body or provides services of public interest.
- [ ] **27. [ENG]** Ensure automatic logging is enabled (Article 26(6)) and logs are retained for at least 6 months (or longer under sectoral law).
- [ ] **28. [COMP]** Monitor the system in operation and suspend use if it poses a risk to health, safety, or fundamental rights (Article 26(5)).
- [ ] **29. [COMP]** Inform affected persons when subject to decisions using a high-risk AI system (Article 26(11)).

### Parallel GDPR work

- [ ] **30. [DPO]** Update Article 30 ROPA to include AI-specific processing activities.
- [ ] **31. [DPO]** Update privacy notice to disclose AI-assisted decision-making (GDPR Article 13/14 + AI Act Article 26(11)).
- [ ] **32. [DPO]** Review Article 22 GDPR (automated decision-making) implications separately — AI Act does not override GDPR.

---

## Phase 4 — Controls (Week 8-14)

The Act requires specific technical and organisational measures. These are not optional.

- [ ] **33. [ENG]** Implement human oversight measures (Article 14) — specific humans with authority to override, pause, or reverse AI output, with training on interpreting the output.
- [ ] **34. [ENG]** Implement logging per Article 12 — automatic records of events throughout lifecycle, identifying risk situations and facilitating post-market monitoring.
- [ ] **35. [ENG]** Implement cybersecurity controls per Article 15 — protection against unauthorised alteration of input or output, adversarial attacks, data poisoning.
- [ ] **36. [COMP]** Establish a quality management system (Article 17, providers only) — written policies covering regulatory compliance, design control, verification, validation, data management, risk management, post-market monitoring, incident reporting.
- [ ] **37. [COMP]** Appoint or confirm the **authorised representative** if you're a non-EU provider placing systems in the EU (Article 22).

---

## Phase 5 — Post-market monitoring (ongoing, starts at deployment)

- [ ] **38. [ENG]** Implement post-market monitoring plan per Article 72 — proactively collect and analyse performance data throughout lifetime.
- [ ] **39. [COMP]** Establish incident reporting process per Article 73 — serious incidents must be reported to market surveillance authorities within 15 days (shorter for fatalities).
- [ ] **40. [ENG + COMP]** Schedule quarterly review of all high-risk systems: re-run risk assessment, update documentation, log changes.

---

## Quick-start scoring — where are you today?

Give yourself 1 point per item marked "done" or "confidently N/A":

- **0-10 points:** You haven't started. Priority: Phase 1 + 2 this week. [Free scanner](https://vigilaiact.com/scanner?utm_campaign=checklist-score-low) will do it for you in 5 minutes.
- **11-20 points:** You've inventoried but not documented. Priority: classify high-risk systems and start Phase 3.
- **21-30 points:** You're mid-sprint. Priority: finish Annex IV documentation and implement Article 14 human oversight.
- **31-40 points:** You're in good shape. Priority: lock in Phase 5 monitoring and run a mock internal audit before August.

---

## Cost and time realities

Expected effort if you start today (April 2026) with zero prior AI governance work, for a company with 5-10 AI systems and 2-3 classified as high-risk:

| Work | Internal hours | External cost (optional) |
|---|---|---|
| Phase 1 — Inventory + classification | 20-40 hrs | €0-€2k consultant |
| Phase 2 — Annex IV documentation (per high-risk system) | 40-100 hrs / system | €5k-€15k / system consultant |
| Phase 3 — GDPR alignment + quality mgmt | 20-40 hrs | €0-€3k |
| Phase 4 — Controls implementation | 30-80 hrs | €0-€10k |
| Phase 5 — Monitoring setup | 20-40 hrs | €0-€5k |
| **Total** | **130-300 hrs** | **€5k-€35k per high-risk system** |

Vigil AI's €199 Assessment covers Phase 1 + 2 (inventory, classification, Annex IV draft for up to 10 systems) in roughly 30 minutes of your time. It doesn't replace Phase 3-5, but gets you 60-70% of the way through the hardest parts.

---

## Frequently asked questions

**Does the AI Act apply to us if we're based outside the EU?**

Yes if: (a) you place AI systems on the EU market or put them into service in the EU, (b) the output of your AI system is used in the EU, or (c) you're a provider established outside the EU whose AI system's output affects people in the EU (Article 2). Non-EU providers must appoint an authorised representative (Article 22).

**Does using ChatGPT at work trigger AI Act obligations?**

Not automatically. If you use ChatGPT for general office tasks (drafting, coding help, summarising), you're a deployer of a GPAI system at low risk. Transparency obligations (Article 50) may apply when AI-generated content is published. OpenAI, as the provider of GPT-4 / GPT-5, carries the provider obligations under Articles 53-55. However, if you build a high-risk application on top of ChatGPT (e.g., CV screening), your application is a high-risk AI system and you become a provider of it.

**What are the fines?**

Three tiers (Article 99):
- Up to **€35M or 7% of global annual turnover** (whichever higher) — prohibited practices (Article 5)
- Up to **€15M or 3%** — most other obligations (data governance, transparency, technical documentation, etc.)
- Up to **€7.5M or 1%** — supplying incorrect, incomplete, or misleading information to authorities

SMEs and start-ups benefit from proportionality (Article 99(6)) — fines take into account size and economic viability.

**Do I need a dedicated AI compliance officer?**

The Act doesn't mandate one title, but the obligations are real. For mid-market companies, a practical setup is: existing DPO covers GDPR + AI Act data governance, CTO or Head of Engineering covers technical documentation, Head of Compliance (or fractional) covers quality management + reporting.

**What's the cheapest compliant path for a 50-person company using ChatGPT + Copilot?**

If both are used for general office tasks with no high-risk application built on top:
1. Document them in your GDPR ROPA (30 min)
2. Update your privacy notice to disclose AI use (30 min)
3. Add AI use policy for employees (2 hrs)
4. Confirm no high-risk Annex III use cases (30 min — use our [free scanner](https://vigilaiact.com/scanner?utm_campaign=checklist-cheapest))
5. Revisit every 6 months

Total: ~4 hours, €0. The heavy obligations only kick in if you're building or deploying something that qualifies as high-risk under Annex III.

**Is Vigil AI a replacement for a compliance consultant?**

No. Vigil AI produces a first-draft classification and Annex IV structure. For public-sector deployment, conformity assessment with notified bodies, or complex in-house model programs, you still need specialist legal and technical advice. Use Vigil to cover the 70% that's the same for everyone, then spend consultant hours on the 30% that's specific to you.

---

**Next step:** [Run the free scan](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=checklist-footer) — covers Phase 1 + 2 in 5 minutes. If the output is useful, the €199 Assessment generates your Annex IV draft.

_All citations reference [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj). Educational content, not legal advice. Consult qualified counsel for regulatory decisions._
