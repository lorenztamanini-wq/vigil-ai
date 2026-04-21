# Vigil AI — Blockers

**Date:** 2026-04-21

Things the agent **cannot do** from here. Each needs a human (you) to execute. Ordered by priority.

---

## 🔴 P0 — Do within 48 hours

### 1. Verify sitemap status in Google Search Console

- **Why:** We submitted the sitemap on 2026-04-03. If it's not indexed yet, none of the SEO work matters.
- **How:** Go to https://search.google.com/search-console → Sitemaps → confirm `https://www.vigilaiact.com/sitemap.xml` shows "Success" (not "Couldn't fetch").
- **If failing:** Use URL Inspection → submit `/sitemap.xml` directly → request re-crawl.

### 2. Configure Plausible goals

- **Why:** Without goals, we can't measure conversion. The events are already firing in code (post Plausible v2 update). We just need to register each event as a "goal" in Plausible dashboard.
- **How:** Follow `06-metrics.md` Step 1. Takes 10 minutes.
- **Blocker if not done:** We're flying blind on paid and content performance.

### 3. Screenshot baseline GSC Performance + PageSpeed Insights

- **Why:** Without a baseline, we can't measure any lift from the SEO changes we're about to deploy.
- **How:**
  1. GSC → Performance → last 28 days → screenshot total impressions + clicks
  2. GSC → Performance → Queries tab → export to CSV
  3. https://pagespeed.web.dev/ → run on `vigilaiact.com` + `/scanner` → screenshot LCP, CLS, TBT
  4. Save everything to `/marketing/baseline-2026-04-21.md` (create this file with the screenshots)

---

## 🟡 P1 — Do within Week 1

### 4. Start LinkedIn Sales Navigator trial

- **Why:** Required for the 50-account list in `05-outbound.md`.
- **How:** https://business.linkedin.com/sales-solutions → 30-day free trial → enter card (you can cancel before Day 30 to avoid charge).
- **Cost:** €70/mo if you keep it. Worth it if outbound shows signal.

### 5. Stand up `@vigilaiact.com` email (Google Workspace)

- **Why:** Cold emails from `@gmail.com` have ~20-40% lower reply rates than from a domain email. Every legal page already references `vigilaiact@gmail.com`, so migrating is not urgent, but inbox reputation matters for outbound.
- **How:**
  - https://workspace.google.com/ → Start free trial → add domain `vigilaiact.com` → verify DNS (add TXT record via Vercel → Domains → `vigilaiact.com` → DNS)
  - Create `hello@vigilaiact.com` (or `massimo@` for personal cold outreach)
  - Warm up: send 5-10 emails/day for the first 2 weeks to avoid spam folder
- **Cost:** €6-12/user/mo
- **Alternative (cheaper):** Zoho Mail has a free tier for 1 user — use that if Workspace is too much.

### 6. Install LinkedIn Insight Tag

- **Why:** Required for LinkedIn Ads conversion tracking. Without it, you can't optimise campaigns.
- **How:**
  - LinkedIn Campaign Manager → Account Assets → Insight Tag → copy JavaScript snippet
  - Add to `app/layout.jsx` `<head>` (same pattern as Plausible)
  - Ask agent to add it in a 15-min session
- **Status:** Not done. Required before Day 11 ad launch.

### 7. Set up Paddle → Google Ads conversion tracking

- **Why:** Bidding on CPA requires Google Ads to know when a real payment happened. Without it, you'll be bidding on page visits, not purchases.
- **How:**
  - Google Ads → Tools → Conversions → new conversion "Assessment Purchase" €199
  - Copy the conversion script
  - In Vigil's Paddle success callback (`Scanner.jsx`) + `/api/webhook` Paddle webhook, fire the `gtag('event', 'conversion', ...)` or equivalent
  - Alternative (simpler): use "Enhanced Conversions for Web" + server-side tag via Paddle webhook
- **Status:** Not done. Nice-to-have before ad launch, required before scaling.

---

## 🟢 P2 — Do within Week 2

### 8. Build ad landers (`/compare/credo-ai`, `/annex-iv-template`)

- **Why:** Paid ads should not send to `/` or `/scanner` — conversion rates will be ~30-50% lower than with dedicated landers.
- **What:** 2-3 Next.js pages that take the blog post content + add: stripped nav, trust signals (reviews / waitlist number / logos), single CTA, no distractions.
- **Time:** ~2-3 hours per lander if you do it yourself, or have the agent build them in one session.
- **Blocker for:** Ad Group 1 (Brand Defence) and Ad Group 3 (Annex IV).

### 9. Consider: static blog at `/blog/<slug>`

- **Why:** All content drafted in this sprint lives in LinkedIn articles + `/marketing/posts/` markdown. LinkedIn posts don't build vigilaiact.com domain authority. Without a `/blog` route, organic SEO will stall.
- **Effort:** 4-6 hours to build minimum viable blog (markdown reader, post template with Article JSON-LD, breadcrumbs, OG tags).
- **Decision:** Founder explicitly de-scoped this from 20-day sprint. Revisit in Q3.

### 10. Set up rollup spreadsheet / Notion tracker

- **Why:** `/marketing/tracker.md` is the single source of truth but if you prefer a spreadsheet, build one now. Columns per `03-content-plan.md` + `05-outbound.md`.
- **Time:** 30 min.

---

## 🔵 P3 — Nice to have, do later

### 11. Sentry error monitoring

- **Why:** You have no visibility into client-side JavaScript errors. If a user's browser crashes on the Scanner page, you never know.
- **Cost:** Free tier (5,000 errors/mo) is fine.
- **Time:** 10 min setup.

### 12. Upstash Redis for persistent rate limiting

- **Why:** Current rate limiter is in-memory, resets on cold start. Fine for launch volume but becomes unreliable at 100+ users/day.
- **Time:** 30 min migration.

### 13. LinkedIn company page for Vigil AI

- **Why:** Running ads from a personal profile vs a company page has different trust signals. Also required for some LinkedIn ad formats.
- **How:** Create "Vigil AI" company page → add logo, cover, about, location (Paradiso, CH)
- **Time:** 20 min.

### 14. GDPR compliance review on cookie banner + Plausible

- **Why:** Plausible is cookie-less and GDPR-safe, but the banner claims "analytics" implying cookies. Legal copy should be accurate.
- **Time:** 15 min wording review.

---

## What the agent CANNOT access (ever)

- Google Search Console data (logins required)
- Paddle Dashboard (logins required)
- LinkedIn Sales Navigator (logins + paid)
- Apollo data (logins + paid)
- Google Ads + LinkedIn Ads accounts (logins + billing)
- Real keyword volume from Ahrefs / SEMrush (paid tools)
- Real competitor pricing (must be verified manually on each vendor's site)
- Sentry (not installed)
- Your email inbox (you send outbound manually)

**How to bridge this:** after each weekly dashboard check, paste the numbers (visitors, conversions, ad spend, CPA) into an agent session as plain text. The agent can then analyse trends, recommend kills/scales, and draft next-week copy based on what's working.

---

## Decisions needed from founder

- [ ] **Day 3:** Build ad landers, or run ads only against `/scanner`? (see #8)
- [ ] **Day 7:** If CPA > €200 on Google Ads, shift budget to outbound tools — do you approve Apollo paid tier (€49/mo)?
- [ ] **Day 11:** If `/annex-iv-template` lander doesn't exist, do we still launch Ad Group 3 (sending to LinkedIn article URL instead)?
- [ ] **Day 20:** Continue or pivot — based on results. Decision to be made then.
