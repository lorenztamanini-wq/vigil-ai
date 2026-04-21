# Vigil AI — Paid Acquisition Test

**Date:** 2026-04-21
**Budget:** €500 Google Ads + €300 LinkedIn Ads = €800 over 20 days
**Goal:** validate channel economics before scaling. At €199 AOV, breakeven CAC with 50% margin = €100.
**Not in scope:** Meta/Instagram (wrong audience for B2B compliance).

---

## CRITICAL DEPENDENCY — landers required before launch

**Do not run ads to `/` (homepage) or `/scanner`.** The homepage is a brand+product page; it converts curious but unmotivated traffic. Paid traffic is intent-matched and needs dedicated landers with zero distraction, one CTA, and copy that matches the ad.

**Landers required:**

| Ad group | Lander URL | Purpose |
|---|---|---|
| Brand defence (Credo / Holistic / Modulos) | `/compare/credo-ai` (and `/compare/holistic-ai`, `/compare/modulos`) | Comparison-focused lander. Hero: "Self-serve EU AI Act scanner for teams that don't need an enterprise governance platform." CTA: free scan. |
| Category (EU AI Act compliance) | `/scanner` is acceptable fallback BUT optimal is `/compliance-scanner` with stripped nav, trust signals, one CTA | Full-funnel product pitch |
| Bottom-funnel (Annex IV) | `/annex-iv-template` | Content-like lander — deliver the template value up front, scan as secondary CTA |

**These landers do not exist today.** See BLOCKERS.md for minimum viable spec. Do not spend ad budget until at least `/scanner` has a clean stripped-nav variant and one comparison lander is live.

**Interim compromise (Days 11-20):** if lander dev is blocked, run Ad Group 2 only (category), sending to `/scanner`. Skip brand defence and Annex IV ad groups until landers exist.

---

## Google Ads — €500 / 20 days (€25/day)

### Ad Group 1 — Brand Defence (€150 total, ~€7.50/day)

**Target:** prospects actively evaluating competitors.

**Keywords (exact match + phrase match):**

```
Exact:
[credo ai alternative]
[credo ai pricing]
[credo ai review]
[credo ai cost]
[holistic ai alternative]
[modulos ai alternative]
[modulos alternative]

Phrase:
"credo ai vs"
"credo ai alternative"
"holistic ai alternative"
"trail ai act"
"modulos ai pricing"
```

**Negative keywords (add to shared list):**

```
-login -jobs -careers -api -sdk -github -review (exclude if we're trying to capture intent, include in phrase above and negative on broad matches)
-internship -salary -funding -crunchbase -logo
```

**Ad variants (3):**

```
Variant A — "Mid-market angle"
H1: Credo AI Alternative | Self-Serve AI Act Scanner
H2: Priced for Teams Under 500 Employees
Desc: Classify your AI systems under Annex III — free. Full Annex IV assessment report — €199. No sales calls, no enterprise contracts.
Display URL: vigilaiact.com/credo-alternative
Final URL: /compare/credo-ai?utm_source=google&utm_medium=cpc&utm_campaign=brand-defence&utm_content=mid-market

Variant B — "Pricing transparency"
H1: Credo AI Pricing Too High?
H2: €199 One-Time vs Enterprise Contracts
Desc: Honest comparison: when Credo AI is right, when Vigil AI is right. Free 5-minute classification scanner included.
Final URL: /compare/credo-ai?utm_campaign=brand-defence&utm_content=pricing

Variant C — "Deadline urgency"
H1: Ready for EU AI Act Aug 2, 2026?
H2: Cheaper than Credo AI, Faster Than Consultants
Desc: Classify AI systems, generate Annex IV docs. Built for 50-500 employee companies. Free scan, €199 full report.
Final URL: /compare/credo-ai?utm_campaign=brand-defence&utm_content=urgency
```

**Landing page:** `/compare/credo-ai` (must be built — see BLOCKERS.md). Copy should be 80% the comparison blog post (Post 1) + removed nav + single scanner CTA.

**Expected performance:**
- CPC: €2-5 (low-volume, low-competition long tail)
- Clicks: ~30-50 over 20 days
- Target conversions: 2-4 free scans, 0-1 paid

---

### Ad Group 2 — Category (€200 total, ~€10/day)

**Target:** prospects searching for the category, broader intent.

**Keywords:**

```
Exact:
[eu ai act compliance tool]
[eu ai act compliance software]
[eu ai act scanner]
[ai act compliance tool]
[ai act readiness tool]

Phrase:
"eu ai act compliance"
"ai act compliance tool"
"ai act scanner"
"ai act assessment tool"
"ai act readiness"
```

**Negative keywords:**

```
-free -course -certification -training -pdf -book -download
-jobs -salary -internship -linkedin
-chatgpt -openai -stability
-act text -full text -regulation text -official
```
(we don't want informational seekers looking for the regulation text itself; we want tool-seekers. But note: `-free` kills discovery-tier matches — if first week shows high-intent `free` clicks, remove that negative.)

**Ad variants (3):**

```
Variant A — "5-minute utility"
H1: EU AI Act Compliance Tool
H2: Classify Your AI Systems in 5 Minutes
Desc: Free risk classification. €199 full assessment. Built for mid-market companies preparing for August 2, 2026.
Final URL: /scanner?utm_source=google&utm_medium=cpc&utm_campaign=category&utm_content=5min

Variant B — "Deadline countdown"
H1: 103 Days to EU AI Act Enforcement
H2: Scan Your AI Systems Now — Free
Desc: Don't find out at audit time. Classify under Annex III, generate Annex IV docs. Free scanner, €199 reports.
Final URL: /scanner?utm_campaign=category&utm_content=deadline

Variant C — "Cost vs consultant"
H1: Skip the €15k AI Act Consultant
H2: Self-Serve Scanner + Reports From €199
Desc: Classify systems, generate Annex IV documentation, identify gaps. No sales calls.
Final URL: /scanner?utm_campaign=category&utm_content=consultant
```

**Landing page:** `/scanner` is acceptable short-term. Long-term: strip-nav variant at `/compliance-scanner` with trust signals (GDPR-friendly, EU-hosted, €199 pricing shown).

**Expected performance:**
- CPC: €3-7 (more competitive)
- Clicks: ~40-60 over 20 days
- Target conversions: 5-10 free scans, 1-2 paid

---

### Ad Group 3 — Bottom-Funnel Utility (€150 total, ~€7.50/day)

**Target:** someone actively looking for an Annex IV template — highest intent per click.

**Keywords:**

```
Exact:
[annex iv template]
[annex iv documentation template]
[ai act annex iv template]
[ai act technical documentation template]
[annex iv checklist]

Phrase:
"annex iv template"
"annex iv documentation"
"annex iv example"
"ai act annex iv"
```

**Negative keywords:**

```
-free (WAIT — we DO offer a free template outline, so keep 'free' allowed; monitor CPA and decide)
-jobs -salary -download pdf
-eur-lex -eurlex -official text
-article 11 (we cover article 11 but don't want pure law-text seekers)
```

**Ad variants (3):**

```
Variant A — "Template delivery"
H1: Annex IV Documentation Template
H2: Free Structure + €199 Auto-Generated Draft
Desc: All 10 required sections explained, with examples. Use our scanner to auto-generate your Annex IV — save 3 weeks.
Final URL: /annex-iv-template?utm_source=google&utm_medium=cpc&utm_campaign=annex-iv&utm_content=template

Variant B — "Example-first"
H1: Annex IV Template With Examples
H2: Every Required Section, Explained
Desc: Written for mid-market companies. Shows what to include, what regulators expect, common mistakes.
Final URL: /annex-iv-template?utm_campaign=annex-iv&utm_content=examples

Variant C — "Auto-generate"
H1: Auto-Generate Your Annex IV Doc
H2: From Scan to Draft in 15 Minutes
Desc: Our €199 assessment report includes a ready Annex IV draft. Cheaper than a consultant, faster than DIY.
Final URL: /annex-iv-template?utm_campaign=annex-iv&utm_content=autogen
```

**Landing page:** `/annex-iv-template` — must be built. Minimum spec: the Annex IV blog post (#4) with a prominent "Generate your Annex IV draft for €199" CTA halfway down.

**Expected performance:**
- CPC: €2-4
- Clicks: ~40-60
- Target conversions: 3-5 free scans, 1-2 paid (high intent)

---

### Google Ads campaign settings

- **Location:** EU27 + Switzerland + UK + Norway (English-speaking + DACH + French + Italian markets)
- **Language:** English + Italian
- **Device:** All (but track desktop vs mobile CPA separately)
- **Bidding:** Manual CPC for first 7 days (so you keep control), switch to Maximise Conversions after conversion tracking fires 10+ times
- **Conversion tracking:** fire on `/scanner` page visit (MVP) + Paddle `checkout.completed` postback (ideal — requires Paddle → GAds integration)
- **Schedule:** all hours, all days — B2B buyers search on weekends too for this category
- **Ad rotation:** optimise for clicks, rotate evenly for first 100 impressions per ad

---

## LinkedIn Ads — €300 / 20 days (€15/day)

### Audience variants (A/B/C)

**Audience A — DPO focus (€100)**

- Job titles: `Data Protection Officer`, `DPO`, `Head of Data Protection`, `Privacy Officer`, `Head of Privacy`
- Company size: 51-500 employees
- Company location: EU27 + Switzerland
- Industry: any (DPOs span industries)
- Exclusion: company names `Credo AI`, `Holistic AI`, `Trail`, `Modulos`, `Securiti`, `PwC`, `Deloitte`, `KPMG`, `EY` (we don't market to competitors' employees)

**Audience B — Compliance lead focus (€100)**

- Job titles: `Head of Compliance`, `Chief Compliance Officer`, `Compliance Manager`, `Compliance Lead`, `Legal Counsel` + `Senior Legal Counsel`
- Company size: 51-500
- Location: EU27 + CH
- Industries (narrow): `Financial Services`, `Insurance`, `HR Technology`, `Software Development`, `Healthcare`, `E-Learning`
- Same exclusions as A

**Audience C — Technical lead focus (€100)**

- Job titles: `CTO`, `Chief Technology Officer`, `VP Engineering`, `Head of Engineering`, `Head of AI`, `Head of Data`
- Company size: 51-500
- Location: EU27 + CH
- Industries: `Software`, `Fintech`, `HR Tech`, `SaaS`
- Same exclusions

### Creative angles (A/B/C — run all 3 against all 3 audiences = 9 variants, then cull weak ones after Day 5)

**Angle 1 — Fear / deadline urgency**

- Visual: a plain dark-blue card with a large "103" and "days to EU AI Act enforcement" — use the landing-page countdown style.
- Headline: `"Do you know which of your AI systems are high-risk?"`
- Intro text: `"August 2, 2026 is 103 days away. If your company uses AI for hiring, credit, insurance, education, or HR decisions — you may need Annex IV documentation. Scan your systems free in 5 minutes."`
- CTA: `Learn More` → `/scanner`

**Angle 2 — Cost comparison vs Credo AI / consultants**

- Visual: a 2-column comparison (Vigil AI €199 vs "Enterprise governance platform €50k+" — don't name Credo AI in the image per LinkedIn policy, but imply it).
- Headline: `"AI Act compliance for the 90% of companies that can't afford Credo AI"`
- Intro text: `"Enterprise AI governance platforms cost €30k-€150k/year. Most mid-market companies don't need that. Vigil AI classifies your systems free, delivers a full Annex IV assessment for €199. Built for teams under 500 employees."`
- CTA: `Learn More` → `/compare/credo-ai`

**Angle 3 — Utility / curiosity**

- Visual: screenshot of the Vigil scanner result page (with risk tiers and readiness score).
- Headline: `"Scan your AI systems for EU AI Act risk — free, 5 minutes"`
- Intro text: `"Your company probably uses ChatGPT, Copilot, and 3-8 other AI tools. Under the EU AI Act, each needs a risk classification. Our free scanner gives you that in 5 minutes. No sales calls."`
- CTA: `Try Free` → `/scanner`

### LinkedIn campaign settings

- **Objective:** Website Visits (first week — to learn CTR/CPC), switch to Lead Generation if CPA >€80 with Website Visits
- **Format:** Single Image Ad (cheapest, fastest to produce)
- **Placement:** LinkedIn feed only (no Audience Network — expensive and low quality)
- **Bid:** Manual CPM, start €15-20 CPM, adjust down after Day 3 if CTR > 0.6%
- **Daily cap:** €15/day, spread evenly
- **Conversion tracking:** LinkedIn Insight Tag installed on vigilaiact.com (see BLOCKERS.md) + fire on `/scanner` page visit

---

## Kill / scale rules

Check every Monday at the 10-min dashboard slot.

### Kill triggers (pause the ad group)

| Condition | Action |
|---|---|
| CPA > €150 after 50 clicks | Pause that ad group |
| CTR < 0.3% after 10,000 impressions (LinkedIn) | Rewrite the creative |
| CTR < 1.5% after 500 impressions (Google) | Rewrite the ad copy |
| Zero scans started after €100 spend on one ad group | Pause |
| Lander bounce rate > 85% on paid traffic | Problem is the lander, not the ad — pause and redesign lander |

### Scale triggers (increase budget)

| Condition | Action |
|---|---|
| CPA < €80 AND 2+ paid conversions | Double daily budget for that ad group |
| CPA < €50 AND 3+ paid conversions | Triple daily budget |
| One ad variant has 3x CTR of others | Pause the losers, duplicate the winner with new variations |

### Quality gate

No scaling until at least **one Paddle payment** has come through paid. Free scans are signal; paid conversions are ground truth.

---

## Expected outcome

Realistic expectations for €800 spread over 3 ad groups + 3 audience × 3 angle LinkedIn:

- **~60-120 scanner starts** (free)
- **3-8 assessments completed** (scan_completed events)
- **0-2 paid conversions** (€0-€398 revenue)
- **CPA on paid: €300-€800** (likely above ideal, but we're paying for learning)
- **Learning: which channel, angle, and audience deserve Phase 2 budget**

Paid alone is unlikely to deliver the 3 paying customers in 20 days. **Outbound is the channel that must do the heavy lifting.** See `05-outbound.md`.

---

## Decision tree — Day 7 check-in

After Day 7 (first week spent), the founder or agent makes this call:

```
If Google Ads CPA < €100 for any ad group → continue, maybe scale
If Google Ads CPA €100-€200 → continue same budget, iterate copy
If Google Ads CPA > €200 across all ad groups → pause Google, shift budget to LinkedIn
If LinkedIn CPL < €50 → scale that audience
If both channels > €200 CPA → pause both, shift €500 to outbound tool (Apollo / Instantly) for Days 8-20
```

Channel decisions should be based on data, not opinions. Log the Day 7 decision in `/marketing/tracker.md`.
