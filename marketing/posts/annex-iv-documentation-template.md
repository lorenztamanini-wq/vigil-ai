---
title: "Annex IV Documentation Template (EU AI Act): The 10 Required Sections"
slug: annex-iv-documentation-template
primary_keyword: Annex IV documentation template
secondary_keywords: [Annex IV AI Act, AI Act technical documentation, EU AI Act Annex IV template, Article 11 AI Act]
meta_description: "A free Annex IV documentation template for EU AI Act compliance. All 10 required sections, what to write in each, common mistakes, and an auto-generated alternative for €199."
author: Vigil AI Research Team
date: 2026-04-29
target_word_count: 2400
canonical_url: https://vigilaiact.com/blog/annex-iv-documentation-template
---

# Annex IV Documentation Template for the EU AI Act (Free Structure)

If you're looking for an **Annex IV documentation template**, you're probably preparing for the August 2, 2026 deadline when most EU AI Act obligations apply to high-risk AI systems. Good — you're ahead of 90% of the companies who will be scrambling in July.

This is a working structure you can copy, fill, and hand to regulators, notified bodies, or enterprise customers asking for AI compliance documentation. It's based directly on **Annex IV of Regulation (EU) 2024/1689** (the EU AI Act), which we'll cite throughout so you can verify every requirement.

> **TL;DR:**
> - Annex IV documentation is **required for all high-risk AI systems** (Article 11 + Annex IV of the AI Act).
> - It covers **10 mandatory sections**, from general description to post-market monitoring.
> - Producing it well takes 40-100 hours of internal work, or €5,000-€15,000 with a consultant.
> - Vigil AI generates a full draft in 15 minutes for €199 — based on the same 10-section structure below.
>
> Skip ahead: [auto-generate your Annex IV draft →](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=annex-iv-template)

---

## What Annex IV is (and isn't)

**What it is:** the technical documentation file you must prepare for every high-risk AI system your organisation places on the EU market or puts into service (Article 11(1) AI Act). The documentation must be kept up-to-date throughout the system's lifetime and made available to regulators on request.

**What it isn't:** a general compliance manifesto, an ethics statement, or a marketing document. It is a specific technical file with 10 defined sections. Regulators will check it against the statutory list — not your in-house framework.

**Who reads it:** market surveillance authorities (each EU Member State appoints one), notified bodies (for certain high-risk categories requiring conformity assessment), your internal legal/compliance team, and increasingly, your enterprise customers who now ask for AI Act proof as part of vendor due diligence.

**Source:** Regulation (EU) 2024/1689, Article 11 (_Technical documentation_) and Annex IV (_Technical documentation referred to in Article 11(1)_). Full text at [eur-lex.europa.eu/eli/reg/2024/1689/oj](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).

---

## Who needs Annex IV documentation

You need Annex IV if **any** AI system you provide or deploy qualifies as high-risk. High-risk is defined in Article 6 and falls into two paths:

1. **Safety component path** (Article 6(1)): the AI system is a safety component of a product, or is itself a product, covered by certain EU harmonisation legislation listed in Annex I (medical devices, machinery, toys, automotive, etc.) and must undergo third-party conformity assessment.
2. **Annex III path** (Article 6(2)): the AI system is used in one of the 8 high-risk use cases listed in Annex III — biometric identification, critical infrastructure, education, employment/HR, access to essential services, law enforcement, migration/asylum/border control, justice/democratic processes.

If you're unsure whether your system falls under either path, run a [free classification scan](https://vigilaiact.com/scanner?utm_campaign=annex-iv-classification) — it takes 5 minutes.

**Who does NOT need Annex IV:** providers of AI systems classified as limited-risk (Article 50 transparency only) or minimal-risk. GPAI model providers have a parallel set of obligations in Article 53 and Annex XI — not Annex IV.

---

## The 10 required sections — full walkthrough

Annex IV lists the content that the technical documentation shall contain. Numbering and headings below track the Annex numbering.

### 1. General description of the AI system

Include:

- Intended purpose (what the system is for)
- Name and version of the system
- Provider / authorised representative / name of deployer (if known)
- Description of how the system interacts with or can be used with hardware or software, including other AI systems
- Software versions and update requirements
- All forms in which the AI system is placed on the market or put into service (embedded hardware, SaaS, API, etc.)
- Description of hardware on which the AI system is intended to run
- Photographs or illustrations showing external features (if physical product)
- A basic description of the user interface and instructions for use

**Common mistake:** generic descriptions written by marketing. You need engineering-grade specificity. "AI-powered recruitment assistant" is not enough — you need the actual model type, input format, output format, and deployment architecture.

**Example paragraph:**

> The system (internal name: ResumeRank v2.3) is a high-risk AI system under Annex III point 4 (employment, worker management). It is a SaaS-deployed REST API that receives candidate CV text (PDF or structured JSON) and returns a ranked score between 0-100 indicating fit against a job description. The system is deployed on AWS eu-west-1 and integrates with customer ATS platforms via webhook. It uses a fine-tuned transformer model based on DeBERTa-v3-base (184M parameters), trained on a proprietary dataset of [X] CV/job-description pairs collected between [Y] and [Z]. Users interact via the ATS interface; there is no direct web UI provided by the AI system.

### 2. A detailed description of the elements of the AI system and of the process for its development

Include:

- Methods and steps performed for development, including recourse to pre-trained systems or tools provided by third parties, and how these were used, integrated or modified by the provider
- Design specifications, including logic, key design choices (including rationale and assumptions made), main classification choices, parameters, and data schemes
- Description of the system architecture — how software components build on or feed into each other
- Where applicable, the data requirements in terms of datasheets describing training methodologies and techniques, training datasets used (scope, main characteristics, collection method, labelling procedures)
- Assessment of the human oversight measures needed (Article 14) including the technical measures put in place to facilitate the interpretation of the output
- Predetermined changes to the AI system and its performance, together with all relevant technical measures put in place to ensure continuous compliance
- Validation and testing procedures used, including information about validation and testing data and their main characteristics, metrics used to measure accuracy, robustness, and compliance, plus test logs dated and signed by responsible persons
- Cybersecurity measures

**Common mistake:** describing what the system does, not how it was built. Regulators want traceability from training data → model → output.

### 3. Detailed information about the monitoring, functioning and control of the AI system

Include:

- Capabilities and limitations of performance
- Expected level of accuracy (against specified metrics) for intended use
- Foreseeable unintended outcomes and sources of risks to health, safety, fundamental rights, and discrimination
- Human oversight measures (Article 14) — how a human supervisor intervenes, stops, or overrides the system
- Technical measures to enable output interpretability
- Input data specifications

**Common mistake:** claiming perfection. State the limitations clearly. A regulator who sees "99.9% accuracy, no foreseeable errors" will assume you haven't tested the edge cases.

### 4. Description of the appropriateness of the performance metrics for the specific AI system

Include:

- Specific metrics used (accuracy, precision, recall, F1, fairness metrics, etc.)
- Rationale for choosing those metrics
- Results of validation and testing against those metrics, disaggregated by protected characteristics where relevant (Article 10(5) on special categories of data)

**Common mistake:** using a single aggregate accuracy number without demographic disaggregation. Regulators explicitly expect you to show performance across groups.

### 5. A detailed description of the risk management system in accordance with Article 9

The risk management system is mandatory throughout the system's lifecycle (Article 9 — _Risk management system_). Include:

- Identified and analysed known and foreseeable risks
- Estimation and evaluation of risks under intended use and reasonably foreseeable misuse
- Risk evaluation based on post-market monitoring data
- Adopted risk management measures and their justification

**Common mistake:** treating this as a one-off document. Article 9(2) requires it to be a "continuous iterative process" across the full lifecycle. Your Annex IV must reflect the current state, with version history.

### 6. A description of relevant changes made by the provider to the system through its lifecycle

Include:

- Any substantial modifications
- The performance impact of those modifications
- How the risk management system was re-run after changes

**Common mistake:** forgetting that "substantial modification" has a specific definition in Article 3(23). If your change meets that definition, it may trigger re-conformity-assessment — not just a documentation update.

### 7. A list of the harmonised standards applied in full or in part

Include:

- Each harmonised standard referenced (e.g., ISO/IEC 42001, ISO/IEC 23894, specific harmonised CEN-CENELEC standards once published)
- Where you did not apply a harmonised standard, describe the solution you adopted to meet the requirement

**Common mistake:** leaving this section blank. Harmonised standards give you the presumption of conformity under Article 40. Not using them is allowed, but you must then prove conformity by other means — which is harder.

### 8. A copy of the EU declaration of conformity referred to in Article 47

This is the declaration your organisation signs stating the AI system complies with the Act. It's a specific form, separate from the Annex IV documentation itself, but a copy is attached here.

**Common mistake:** treating the declaration as an afterthought. It's a legal document signed by a natural or legal person who takes responsibility for conformity. Get legal review before signing.

### 9. A detailed description of the system in place to evaluate the AI system performance in the post-market phase, in accordance with Article 72

Include:

- Post-market monitoring plan (structured, documented)
- How data is collected from deployed systems
- How anomalies, incidents, and degradation are detected
- Reporting processes to relevant authorities (Article 73 serious incidents)

**Common mistake:** assuming "we'll monitor things" is enough. The plan must be specific, written, and active from day one of deployment.

### 10. The instructions for use referred to in Article 13

The instructions delivered to the deployer (i.e., the downstream customer operating the system). Include:

- Identity of the provider
- Intended purpose
- Level of accuracy, robustness, cybersecurity
- Known or foreseeable circumstances that may lead to risks
- Technical capabilities and characteristics relevant for output explanation
- Performance regarding specific groups where relevant
- Specifications for input data
- Human oversight measures
- Expected lifetime and maintenance / care measures

This section often overlaps with your product documentation, but it must be structured to match Article 13's checklist.

---

## Common mistakes we see across Annex IV drafts

Across dozens of Annex IV-style drafts we've reviewed:

1. **Marketing language creeps in.** "State-of-the-art AI" means nothing to a regulator. Use precise, technical terms: "fine-tuned DeBERTa-v3-base, F1=0.87 on held-out evaluation set."
2. **Missing risk management lifecycle.** Most drafts contain a risk assessment snapshot. Article 9 requires a _continuous iterative process_ with version history.
3. **No demographic disaggregation.** Section 4 performance metrics without breakdown by protected groups is a red flag under Article 10.
4. **Post-market monitoring section says "TBD".** This is probably the single most common gap. Article 72 makes post-market monitoring mandatory; a TBD here suggests the system isn't ready for market.
5. **Instructions for use are identical to product docs.** Article 13 has a specific content list — tick each item explicitly.
6. **No version control.** The documentation must be kept up-to-date. We see drafts from 2024 sitting unchanged in 2026. That's not compliant.
7. **Treating GPAI model use as automatic compliance.** If your high-risk system uses GPT-4 under the hood, your GPAI provider has obligations under Articles 53-55, but _your_ Annex IV still covers your system's use of it.

---

## Tools and skills required to produce Annex IV

Realistically, producing a proper Annex IV takes:

- **An ML/data engineer** (or equivalent) — 20-40 hours to document architecture, training data, validation, testing
- **A compliance/legal lead** — 10-20 hours to ensure coverage against Articles 9-15 and Annex IV
- **A product lead** — 5-10 hours to document intended purpose, instructions for use, deployer-facing content
- **Review loops** — 5-15 hours

**Total: 40-100 hours** per high-risk system, for the first draft. Updates are much cheaper (5-20 hours per revision).

**Cost tally:**

- Internal cost: €5,000-€15,000 per system (at loaded mid-market salaries)
- Consultant cost: €10,000-€30,000 per system (Big 4 or AI-focused boutique)
- Vigil AI €199 Assessment: auto-generated draft covering all 10 sections, for review by your internal team

---

## Faster route — auto-generated draft with Vigil AI

Vigil AI's €199 Assessment produces a full Annex IV draft based on:

- The system descriptions you provide in the scanner
- Our structured guidance for each of the 10 sections
- Section-specific prompts covering the exact Annex IV requirements

**The draft is a starting point — not a signed document.** Your legal or compliance team should:

1. Review each of the 10 sections for factual accuracy
2. Fill in proprietary technical detail (training data, specific metrics) you couldn't put in the scanner
3. Attach the signed Article 47 declaration
4. Keep the document under version control and revisit after each substantial change

What you save: 30-60 hours of internal structuring time. You're paying the €199 to skip the "what does Annex IV even require?" phase and start from a compliant skeleton.

[Run the scanner → generate your draft →](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=annex-iv-generate)

---

## Frequently asked questions

**Do deployers need to produce their own Annex IV, or only providers?**

Under Article 11, technical documentation is a **provider** obligation. If you are only a deployer (end-user of a high-risk AI system supplied by another company), you do not produce Annex IV. You have separate obligations under Article 26 (Obligations of deployers) — logging, human oversight, data input monitoring. But if you substantially modify the system or put it on the market under your own name, you become a provider and trigger Article 11.

**Does using ChatGPT or Claude trigger Annex IV?**

Using a general-purpose AI model in your organisation does not by itself trigger Annex IV. Annex IV is a provider obligation for high-risk AI systems. If you build a high-risk AI system on top of GPT-4 or Claude, YOUR system needs Annex IV documentation (and the GPAI provider has separate obligations under Articles 53-55). If you're using ChatGPT for general office tasks, no Annex IV is required.

**What if my system was deployed before August 2, 2026?**

Legacy high-risk AI systems already on the market or in service benefit from transitional provisions in Article 111. Systems placed on the market before the obligations apply are generally exempted _unless_ they undergo significant changes to their design. Check Article 111 carefully — the transitional rules are specific and depend on whether the system is a public-sector or private-sector system.

**How often does Annex IV need to be updated?**

It must be "up-to-date" throughout the system's lifetime (Article 11(1)). In practice: revisit after every substantial modification (Article 3(23)), annually at minimum, and after any post-market incident that changes the risk picture.

**Is there an official Annex IV template published by the European Commission?**

Not as of April 2026. The Commission is expected to publish guidance and possibly template forms, but the statutory text in Annex IV itself is the authoritative content list. Standards bodies (CEN-CENELEC, ISO/IEC) are working on harmonised standards that will give presumption of conformity, but no single "official template" exists yet.

**Can I use this structure for multiple AI systems?**

Yes — the Annex IV structure applies per system. Use one document per high-risk AI system. A company with 3 high-risk systems produces 3 Annex IV files, each with its own risk management lifecycle.

---

**Next step:** [Start your free scan](https://vigilaiact.com/scanner?utm_source=blog&utm_medium=post&utm_campaign=annex-iv-footer) to find out which of your AI systems are high-risk and trigger Annex IV, or go straight to the €199 Assessment to generate your draft.

_All citations reference [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj). This article is educational content, not legal advice. Consult qualified legal counsel for regulatory decisions._
