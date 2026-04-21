# Vigil AI — 20-Day Marketing Sprint Executive Summary

**Date:** 2026-04-21
**Sprint window:** Day 1-20 (2026-04-21 → 2026-05-10)
**Goal:** 3 paying €199 customers + compounding organic traffic
**Budget:** €500 Google Ads + €300 LinkedIn Ads = €800

---

## What was built in this session (Day 1)

### Strategy documents (in `/marketing/`)

| File | Purpose |
|---|---|
| `01-audit.md` | On-page SEO audit, top 5 fixes, GSC verification checklist |
| `02-keywords.md` | 30-keyword map + teardown of 5 competitors (Credo, Holistic, Trail, Modulos, Securiti) |
| `03-content-plan.md` | 10-post editorial calendar with outlines, slugs, FAQ schema, distribution plan |
| `04-paid.md` | €500 Google Ads test (3 ad groups, keywords, negatives, 9 ad variants) + €300 LinkedIn test (3 audiences × 3 angles = 9 creatives) + kill/scale rules |
| `05-outbound.md` | 2-persona ICP, Sales Nav + Apollo search strings, 4-touch sequence with full copy, 3 objection scripts |
| `06-metrics.md` | Plausible goals config, Monday 10-minute dashboard, leading/lagging indicators, kill criteria |
| `07-daily-plan.md` | Day 1-20 execution schedule, max 90 min/day, split by founder vs agent |
| `BLOCKERS.md` | What the agent can't do — prioritised action list for you |
| `EXECUTIVE_SUMMARY.md` | This file |

### Blog drafts (in `/marketing/posts/`)

| File | Primary keyword | Word count | Status |
|---|---|---|---|
| `credo-ai-alternative.md` | Credo AI alternative | ~2,000 | Final draft, ready to publish |
| `annex-iv-documentation-template.md` | Annex IV documentation template | ~2,400 | Final draft, ready to publish |
| `eu-ai-act-compliance-checklist.md` | EU AI Act compliance checklist | ~2,000 | Final draft, ready to publish |
| `eu-ai-act-compliance-checklist.it.md` | checklist conformità AI Act | ~2,000 | Italian translation — Ticino/Italy angle |

### Technical SEO code changes

| Change | File(s) | Impact |
|---|---|---|
| FAQ JSON-LD schema on homepage | `app/page.jsx` | Rich results eligibility — FAQ accordion can appear directly in Google SERPs |
| BreadcrumbList schema on all inner pages | `app/{scanner,privacy,terms,cookies,refund-policy}/page.jsx` via `lib/breadcrumb.js` helper | Breadcrumb display in SERPs, stronger site structure signal |
| Primary-keyword kicker above H1 on homepage | `components/Landing.jsx` | "EU AI Act Compliance Scanner" now appears in the first block of content Google reads on `/` |
| Homepage meta description sharpened | `app/page.jsx` | Adds pricing anchor ("€199") and deadline urgency for CTR |
| Scanner page meta rewrite | `app/scanner/page.jsx` | Primary KW + Annex III + "no signup" hook |
| Sitemap `lastModified` bumped to 2026-04-21 | `app/sitemap.js` | Prompts Google to re-crawl |

**No regressions.** Existing Organization + SoftwareApplication JSON-LD, canonical URLs, OG tags, Twitter cards, Google verification, and Plausible wiring remain unchanged.

---

## What you need to do — prioritised

### 🔴 Do today (Day 1, 60 min)

1. **Deploy these changes** — commit + push main branch, Vercel deploys automatically
2. **Configure Plausible goals** — 10 goals, instructions in `06-metrics.md` §Step 1 (10 min)
3. **Verify sitemap in Google Search Console** — confirm "Success", re-submit if needed (5 min)
4. **Screenshot baseline** — GSC Performance + PageSpeed Insights, save to `/marketing/baseline-2026-04-21.md` (15 min)
5. **Start LinkedIn Sales Navigator trial** + build 10 accounts (30 min)

### 🟡 Do this week (Week 1, 4-6 hrs total)

6. **Publish Post 1** (Credo AI Alternative) as LinkedIn Article on Day 2
7. **Send 10 Touch 1 LinkedIn connects/day** starting Day 2
8. **Publish Post 2** (Holistic AI Alternative) on Day 4 — agent writes from the outline
9. **Build full 50-account target list** by Day 5
10. **Install LinkedIn Insight Tag** (for when LinkedIn Ads launches Day 11)

### 🟢 Do in Week 2-3

11. **Launch Google Ads Ad Group 2** (Category, ~€10/day) Day 8
12. **Publish Posts 3-10** per calendar (agent-drafted, founder publishes)
13. **Launch LinkedIn Ads** Day 11 — DPO audience × Fear angle
14. **Send 10 Touch 1 + 5 Touch 3 emails/day** throughout

Full daily breakdown: `07-daily-plan.md`.

---

## Top 3 risks

### Risk 1 — **Ads without dedicated landers will underperform**

The paid plan assumes dedicated landing pages at `/compare/credo-ai` and `/annex-iv-template`. These do not exist. Sending ad traffic to `/scanner` is a fallback — expect 30-50% lower conversion than with proper landers.

**Mitigation:**
- Option A (recommended): Agent builds 2 minimal landers on Day 3-4 (~3-4 hours of agent work). Founder reviews and approves.
- Option B: Run only Ad Group 2 (Category → `/scanner`) and delay Ad Groups 1 and 3 until Week 3.

### Risk 2 — **No blog means content doesn't compound on vigilaiact.com**

Founder decided against building a `/blog` in this sprint. Posts ship to LinkedIn Articles + (optionally) Substack, which carries SEO juice for those platforms but not for vigilaiact.com. Long-term organic growth will be blocked until a blog exists on the domain.

**Mitigation:**
- Track LinkedIn Article engagement as the interim traffic signal (not ranking)
- Every LinkedIn Article must have a canonical link to `vigilaiact.com/scanner` with UTM tags
- Revisit `/blog` decision in Q3 2026 once the sprint's paid+outbound results tell you whether the audience is big enough to justify ongoing content investment
- Consider hiring the build out as a 1-day freelancer engagement (~€500-€1,000) if you want to avoid founder/agent time

### Risk 3 — **20 days is too short for paid ads to find the signal**

€800 across 3 Google ad groups + 9 LinkedIn creatives is below the volume needed to confidently find winners. At expected CPCs, you'll see ~100-200 total clicks. That's enough to identify top-1 performers; not enough to optimise statistically.

**Mitigation:**
- Outbound is the channel most likely to produce the first 3 paying customers. Don't let ad disappointment distract from outbound execution (10 Touch 1 connects/day, every day).
- Treat the €800 as a **learning budget**: you're buying signal on channel + audience + angle, not attempting ROAS.
- On Day 7, make the kill/scale decision on paid per the rules in `04-paid.md` — don't keep spending just because money is allocated.

---

## Honest expected outcome at Day 20

Based on realistic mid-market B2B compliance SaaS benchmarks, with 20 days and this budget:

| Metric | Floor | Target | Stretch |
|---|---|---|---|
| Scanner starts | < 30 | 80-150 | 250+ |
| Scanner completions | < 10 | 25-50 | 80+ |
| Plausible visitors | < 200 | 500-1,000 | 2,000+ |
| Waitlist signups | < 5 | 15-30 | 50+ |
| Outbound conversations | < 3 | 5-10 | 15+ |
| **Paid customers** | **0** | **1-3** | **5+** |
| **Revenue** | **€0** | **€199-€597** | **€995+** |

**Goal: hit target range.** If we land 2-3 paid customers + >5 real conversations + at least one LinkedIn article driving sustained scanner traffic, the sprint worked. Continue.

If we land 0 paid customers + outbound reply rate < 5% + organic traffic flat — the ICP hypothesis is wrong, not the execution. Revisit personas on Day 20.

---

## File manifest

```
/marketing/
├── 01-audit.md
├── 02-keywords.md
├── 03-content-plan.md
├── 04-paid.md
├── 05-outbound.md
├── 06-metrics.md
├── 07-daily-plan.md
├── BLOCKERS.md
├── EXECUTIVE_SUMMARY.md    ← you are here
└── posts/
    ├── credo-ai-alternative.md
    ├── annex-iv-documentation-template.md
    ├── eu-ai-act-compliance-checklist.md
    └── eu-ai-act-compliance-checklist.it.md

/app/
├── page.jsx                 ← FAQ schema + sharpened meta
├── sitemap.js               ← lastModified bumped to 2026-04-21
├── scanner/page.jsx         ← BreadcrumbList + meta rewrite
├── privacy/page.jsx         ← BreadcrumbList
├── terms/page.jsx           ← BreadcrumbList
├── cookies/page.jsx         ← BreadcrumbList
└── refund-policy/page.jsx   ← BreadcrumbList

/components/
└── Landing.jsx              ← Kicker text above H1 ("EU AI Act Compliance Scanner")

/lib/
└── breadcrumb.js            ← Shared helper for BreadcrumbList JSON-LD
```

---

## Next agent session (suggested)

**Day 3 — build ad landers + polish Post 2**

Estimated 2-3 hours. Agent:

1. Builds `/compare/credo-ai` and `/annex-iv-template` as minimal dedicated landers (reusing existing design system + pulling copy from blog drafts)
2. Updates sitemap to include the new landers
3. Polishes Post 2 (Holistic AI Alternative) from outline to final draft
4. Adds Article JSON-LD hooks ready for when blog goes live

Founder approves or de-scopes lander work based on ad performance after Day 7.
