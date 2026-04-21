# Vigil AI — Outbound Playbook

**Date:** 2026-04-21
**Goal:** 3 paying customers in 20 days. Outbound is the channel most likely to deliver that — paid ads can't convert fast enough at this budget.
**Volume target:** 50 accounts, 100 contacts, 400 touches over 20 days.
**Tools required:** LinkedIn Sales Navigator (€70/mo, start the free trial), a clean email (@vigilaiact.com via Google Workspace would be ideal — use `vigilaiact@gmail.com` for now and note this in BLOCKERS.md), optionally Apollo (€0 free tier or €49/mo).

---

## ICP — two tight personas

### Persona 1 — **"The anxious DPO"**

- **Role:** Data Protection Officer / Head of Data Protection / Privacy Officer
- **Seniority:** DPO, Senior DPO, Head of Privacy
- **Company size:** 50-500 employees
- **HQ country:** EU27 + Switzerland (extended to UK where the company has meaningful EU exposure)
- **Industries (prioritised — highest AI exposure):**
  1. Financial Services (credit scoring, fraud detection)
  2. Insurance (underwriting, claims triage)
  3. HR Technology (recruitment, performance management)
  4. Healthcare (medical triage, diagnostics)
  5. Education / E-Learning (proctoring, grading)
  6. Recruitment (ATS vendors, assessment platforms)
- **Trigger signals:**
  - Company published an AI policy in the last 12 months
  - Company hired an "AI lead" or "Head of AI" in the last 6 months
  - Company announced AI product feature publicly
  - Company mentions ChatGPT / Copilot / Claude in public posts
  - Company is in a high-risk Annex III industry (above)

**Buyer pain (the thing we message against):** "I know the AI Act is coming August 2026. I don't know which of our AI systems qualify as high-risk. My legal team says we need Annex IV docs. I have no budget for Credo AI (€50k+). I don't know what to write in an Annex IV."

### Persona 2 — **"The overloaded compliance lead at an AI-native scale-up"**

- **Role:** Head of Compliance / Chief Compliance Officer / Compliance Manager / Legal Counsel
- **Seniority:** Head of / Lead / Manager level
- **Company size:** 50-500
- **HQ:** EU27 + CH
- **Industries:**
  1. B2B SaaS (any vertical)
  2. Fintech
  3. HR Tech
  4. MarTech / AdTech
  5. PropTech
- **Trigger signals:**
  - Company raised Series A/B in last 12 months
  - Company hiring compliance / legal roles
  - Company launched AI feature in last 6 months
  - Founder or CTO posts about "responsible AI" / "AI governance"

**Buyer pain:** "We ship AI features to EU customers. Customers are asking us for AI Act documentation. Our legal team is 1-2 people. I need a template + a way to prove we've classified our stuff."

---

## 50-account target list — how to build it

### LinkedIn Sales Navigator search strings

#### For Persona 1 (DPO)

Save as "DPO-EU-midmarket" lead list.

```
Function: Legal, Administrative
Job title (current): Data Protection Officer OR DPO OR Head of Data Protection OR Privacy Officer OR Head of Privacy
Company headcount: 51-200 AND 201-500
Company location: European Union (all countries) OR Switzerland
Exclude companies: Credo AI, Holistic AI, Trail, Modulos, Securiti, PwC, Deloitte, KPMG, EY, Accenture, IBM, Microsoft (you don't sell to their DPOs)
```

Save filters. Target: ~800-1,500 results. You'll work through the top 200 by industry filter.

#### For Persona 2 (Compliance at AI-native)

Save as "Compliance-AI-native-EU" lead list.

```
Function: Legal, Consulting
Job title: Head of Compliance OR Chief Compliance Officer OR Compliance Manager OR Senior Legal Counsel OR Head of Legal
Company headcount: 51-500
Company location: EU + Switzerland
Industry: Software Development, Financial Services, Technology, Internet
Company keywords (in description): "AI" OR "machine learning" OR "automation"
Same exclusions as above
```

#### Filter for quality (both personas)

On the resulting lead list, use Sales Nav's column filters:

- **Changed jobs in last 90 days** = no (prefer tenured people — faster to buy)
- **Posted on LinkedIn in last 30 days** = yes (active, reachable)
- **Years in current position** = 1-8 (not too new, not retired-in-seat)

### Apollo filters (if using Apollo as backup / email enrichment)

```
Job titles (contains any): Data Protection Officer, DPO, Head of Privacy, Head of Compliance, Chief Compliance Officer, Compliance Manager
Employee count: 51-500
Country: Germany, France, Netherlands, Spain, Italy, Ireland, Switzerland, Belgium, Austria, Denmark, Sweden, Finland, Poland
Industry: Financial Services, Insurance, Software, Information Technology, Human Resources, Healthcare
Email verified: Yes (save budget)
Technology used (bonus): ChatGPT Enterprise, Microsoft Copilot, Google Vertex AI, Anthropic Claude
```

Export 200 contacts to CSV. Dedupe against Sales Nav list.

### Target list methodology — 50 accounts

1. Pull 100-150 companies from combined Sales Nav + Apollo
2. Manually filter to 50 on these criteria:
   - Company has a website that loads + shows real activity
   - Has a DPO or compliance lead with a reachable LinkedIn
   - At least 1 signal of AI use (public feature, LinkedIn post mentioning AI, job listing with "AI" in title)
   - Not already in contact with us
   - Not in a country where language barrier is blocking (pause list: JP, KR, etc — but EU is fine)
3. For each account, identify **2 contacts**: the primary DPO/compliance lead + one secondary (CTO, Head of Legal, Head of Product if AI-facing)
4. Save in a spreadsheet with columns: Company, Contact 1 name, Contact 1 title, LinkedIn URL, Email (from Apollo), Industry, AI-signal-source, Status, Last touch date

Target: 50 accounts × 2 contacts = **100 contacts** by end of Day 2.

---

## 4-touch sequence

Over 10 business days per prospect. Maximum 4 touches — after that, stop (don't be a pest).

### Touch 1 — LinkedIn connection request with note (Day 0)

**Character limit:** 300 (connection notes). Keep under 280.

```
Hi {{firstName}} — I build a free EU AI Act classification scanner for teams like {{company}}.

{{trigger_reference}} — curious whether AI Act compliance is on your roadmap for Aug 2, 2026? Happy to share what we're seeing with mid-market DPOs.

No pitch. Just a question.
```

**{{trigger_reference}} examples:**

- "Saw your post on [topic]" — paste 4-6 words of the actual post
- "Noticed {{company}} recently [hired X / launched Y]" — from their company page
- "You mentioned ChatGPT in a post last month"
- If no trigger available: "{{company}} is exactly the size where AI Act planning gets messy"

**Acceptance rate target:** 25-35%. If lower after 40 sends, rewrite the intro.

**Volume:** 5-10 per day (LinkedIn Sales Nav free accounts are limited to ~100 connection requests/week, paid trial allows more).

---

### Touch 2 — LinkedIn DM after connection accepted (Day 2-3 after acceptance)

Short. Deliver value. No meeting ask yet.

```
Thanks for connecting, {{firstName}}.

Quick context: I built Vigil AI — a self-serve EU AI Act scanner. Classifies your AI systems under Annex III in 5 minutes (free), generates Annex IV docs for €199.

One resource you might actually want: a 40-point EU AI Act compliance checklist organised by role (DPO / CTO / Compliance). Wrote it last week:

→ {{link_to_checklist_post}}?utm_source=linkedin&utm_medium=dm&utm_campaign=outbound

No meeting ask. If the checklist is useful and you want to try the free scan, it's at vigilaiact.com/scanner.
```

**Reply rate target:** 8-15%. If lower, the content isn't landing — swap link for a more specific resource (eg the Annex IV template post).

---

### Touch 3 — Email 1 (Day 5 after Touch 2, or Day 3 after accepted connect if no Touch 2 reply)

Sent from `vigilaiact@gmail.com` (or `hello@vigilaiact.com` once Google Workspace is set up).

**Subject options (A/B test):**

- A: `{{firstName}}, Annex IV question about {{company}}`
- B: `{{company}}'s AI Act position?`
- C: `{{firstName}} — 5-min AI Act classifier`

**Body:**

```
Hi {{firstName}},

I saw {{company}} uses {{AI_tool_mention_or_generic}}.

Under the EU AI Act (enforcement Aug 2, 2026), if that tool touches {{HR / credit / insurance / education / healthcare}}, you may need Annex IV documentation.

I run Vigil AI — a self-serve scanner for EU AI Act classification. It's built specifically for mid-market teams that don't need a €50k/year governance platform.

→ 5-minute free scan: https://vigilaiact.com/scanner?utm_source=email&utm_medium=outbound&utm_campaign=touch3
→ 40-point compliance checklist: {{link_to_checklist}}

If you're already on top of AI Act prep, ignore this. If not — the free scan gives you a risk tier per system and a readiness score. Useful even if you don't buy anything.

Best,
{{sender_name}}
Vigil AI — vigilaiact.com
```

**Personalisation tokens to fill before sending (keep it real):**

- `{{firstName}}` — from LinkedIn
- `{{company}}` — from LinkedIn
- `{{AI_tool_mention_or_generic}}` — from their tech stack (Apollo) or public posts. Fallback: "AI tools internally"
- `{{HR / credit / insurance / education / healthcare}}` — pick based on their industry

**Reply rate target:** 5-10% (cold email benchmark for B2B).

---

### Touch 4 — Email 2 — "last note" (Day 10 after Touch 3)

Polite close. Leave the door open.

**Subject:**

- `Last note, then I'll stop — {{firstName}}`

**Body:**

```
{{firstName}},

Last note on AI Act compliance — I understand it's probably not this month's fire.

If/when it becomes one, two things that may save you time:

1. Free 5-min classification scanner: https://vigilaiact.com/scanner?utm_campaign=touch4
2. Annex IV documentation template (free, no gate): {{link_to_annex_iv_post}}

I wrote both because the mid-market AI Act story is basically: "too expensive to hire a consultant, too complex to DIY, too late to ignore." If that's your team, happy to help.

Best of luck whatever you decide,
{{sender_name}}
```

**Reply rate:** 2-5% — mostly polite declines, occasional "send me more info when you have X."

---

## Response handling — 3 objection scripts

### Objection 1: "Too expensive" (even at €199)

**What they're really saying:** "I don't have budget authority / I'm not convinced of the value yet."

**Response:**

```
Fair point. For context:

— Our free scan is truly free — no card, no limit on what you see in your results.
— The €199 assessment is one-off, and it replaces ~€5-15k of consulting work (a junior compliance consultant billing 10-30 hours to produce equivalent documentation).
— If budget is the blocker but you'd buy at a lower point, let me know your ceiling and we'll figure it out.
— If you want to try the free scan first and decide after, the €199 is there when you need it — no urgency.

Which of those is useful?
```

**Why it works:** Reframes from "€199 is a lot" to "€199 vs €5-15k consultant". Then offers the free tier as a zero-risk next step.

---

### Objection 2: "We have a consultant for this"

**What they're really saying:** "I've already delegated this / I don't want to manage another vendor."

**Response:**

```
Makes sense. Two things that might still be useful:

1. Our scanner output feeds directly into what a compliance consultant needs (risk classifications, Annex III mapping). Teams use us as a **pre-consultant filter** so the consultant isn't billing hours on low-risk systems. Can save you 30-60% of consultant time.

2. If your consultant is producing Annex IV documentation, our €199 assessment is a useful second opinion. We've seen consultant-written Annex IV drafts that miss post-market monitoring sections or mis-classify human-oversight setups.

Happy to send you a sample output to compare against what your consultant delivered — no pitch, just the file.
```

**Why it works:** Accepts their decision, offers to complement rather than replace, creates a reason to engage without selling.

---

### Objection 3: "Not urgent / AI Act isn't a priority yet"

**What they're really saying:** "This isn't on my top-5 this quarter."

**Response:**

```
Totally fair. Two data points to park in your mental model:

1. **High-risk AI systems deployed after Aug 2, 2026 cannot be placed on the EU market without Annex IV documentation** (Regulation (EU) 2024/1689, Article 16). So if {{company}} is rolling out any new AI-touching feature in Q2/Q3 — that's already in scope.

2. **GPAI models (GPT-4, Claude, Gemini) had their obligations kick in on Aug 2, 2025**. If you're building on top of those, your provider's compliance docs are already landing in your inbox — you need a way to track them.

If neither applies, you're fine to park this. If either does, our free scan flags it in 5 minutes.

No pressure either way.
```

**Why it works:** Gives them two verifiable facts that create urgency without sounding pushy. If neither applies, we respect that. If one does, we've reframed "not urgent" into "actually, this is now."

---

## Tracking — outbound tab in /marketing/tracker.md

| Contact | Company | Persona | Touch 1 (date) | Accepted? | Touch 2 | Reply? | Touch 3 | Touch 4 | Status | Revenue |
|---|---|---|---|---|---|---|---|---|---|---|

Update weekly. Kill inputs that don't work.

---

## Daily outbound rhythm

- **20 min/day** for outbound (inside the 90-min daily budget)
- **Day 1-2:** build list (100 contacts)
- **Day 3 onwards:** 10 Touch 1 sends/day (LinkedIn) + 10 Touch 3 sends/day (Email to contacts whose Touch 1 was 5+ days ago)
- **Weekly:** review reply rates, rewrite copy that underperforms

**Volume math over 20 days:**

- 100 contacts × 4 touches = 400 touches
- Expected: 25-35% LinkedIn accept = 25-35 connections → 8-15 Touch 2 replies
- Expected: 5-10% email reply = 5-10 conversations
- Realistic: **3-8 meaningful conversations, 1-3 free scans completed, 1-2 paid conversions**

This is the channel most likely to deliver the "first 3 paying customers" goal.
