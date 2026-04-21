# Vigil AI — Measurement

**Date:** 2026-04-21
**Reality:** You run **Plausible**, not GA4. The brief asked for GA4 events — I'm delivering the Plausible equivalent because that's what's wired. A GA4 migration path is noted at the bottom if you want richer funnel analysis later.

---

## Events already firing in your code

These are in `components/Landing.jsx` and `components/Scanner.jsx` via the `Analytics._send()` helper. After the Plausible v2 snippet update, every one of these calls `window.plausible(event, { props })`.

| Event name | Where it fires | Purpose |
|---|---|---|
| `scan_started` | User clicks "Start Free Scan" on Landing or opens `/scanner` | Top-of-funnel intent |
| `scan_completed` | Classification API returns 200 with results | Mid-funnel — they saw their risk classification |
| `paywall_shown` | Free user hits the 3-system limit modal | Purchase intent signal |
| `checkout_opened` | Paddle overlay opens | High-intent — they clicked pay |
| `payment_completed` | Paddle success callback fires | **The key conversion** |
| `pdf_downloaded` | User downloads the assessment PDF | Post-purchase satisfaction signal |
| `deep_dive_requested` | Deep dive button click | Upsell intent |
| `waitlist_signup` | Landing email capture form submitted | Lead for future re-marketing |

---

## Step 1 — Configure Plausible goals (10 min, do this today)

In your Plausible dashboard → Site Settings → **Goals** → add each:

| Goal | Type | Trigger |
|---|---|---|
| Scan started | Custom event | `scan_started` |
| Scan completed | Custom event | `scan_completed` |
| Paywall shown | Custom event | `paywall_shown` |
| Checkout opened | Custom event | `checkout_opened` |
| **Payment completed** | Custom event | `payment_completed` — **attach revenue: €199** |
| PDF downloaded | Custom event | `pdf_downloaded` |
| Deep dive requested | Custom event | `deep_dive_requested` |
| Waitlist signup | Custom event | `waitlist_signup` |
| Scanner visit | Pageview | URL contains `/scanner` |
| Refund-policy visit | Pageview | URL contains `/refund-policy` (surprisingly high correlation with purchase intent — they're checking before buying) |

**Revenue attribution on `payment_completed`:** Plausible supports revenue goals. In `components/Scanner.jsx`, when firing `payment_completed`, pass `{ revenue: { amount: 199, currency: 'EUR' } }`. If the current code doesn't do this, add it.

---

## Step 2 — UTM parameters for every outbound link

Without UTMs, Plausible shows traffic as "Direct / None" and you'll have no idea what's working.

**Canonical UTM template:**

```
https://vigilaiact.com/<page>?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>&utm_content=<variant>
```

**Required UTM values by channel:**

| Channel | utm_source | utm_medium | utm_campaign |
|---|---|---|---|
| Google Ads | `google` | `cpc` | `brand-defence` / `category` / `annex-iv` |
| LinkedIn Ads | `linkedin` | `cpc` | `dpo` / `compliance` / `cto` |
| LinkedIn DM (outbound) | `linkedin` | `dm` | `outbound-touch2` |
| LinkedIn post (organic) | `linkedin` | `social` | `post-<yyyymmdd>` |
| Email (outbound cold) | `email` | `outbound` | `touch3` / `touch4` |
| LinkedIn article | `linkedin` | `article` | `post-<slug>` |
| Substack newsletter | `substack` | `newsletter` | `issue-<n>` |

Build your links with a spreadsheet template. Paste every link through it before sending.

---

## Step 3 — Monday 10-minute dashboard

Every Monday at 9am. Set a recurring calendar invite. No more than 10 minutes.

### Minute 0-2: Plausible
- Open Plausible → last 7 days
- Note: visitors, top sources, `scan_completed` count, `payment_completed` count
- Red flag: visitors up but `scan_started` flat = top-of-funnel leak (landing page isn't converting)

### Minute 2-4: Paddle
- Open Paddle → Transactions → last 7 days
- Note: # of payments, total € revenue, refunds, failed attempts
- Check: webhook delivery status (Settings → Notifications → Event history). Any 500s to your endpoint = customers paid but didn't get access

### Minute 4-6: Google Search Console
- Performance tab → last 7 days (compare to previous 7)
- Note: impressions, clicks, avg position, CTR
- Check new queries: has anything new started impressing?

### Minute 6-8: Vercel Logs
- Deployments tab → current deploy
- Logs → filter last 7 days, status ≥ 500
- Any errors? Screenshot for follow-up

### Minute 8-10: Outbound + Ads
- LinkedIn Sales Nav → Lead list → filter "Last activity: last 7 days"
- Count: connects accepted, DMs replied
- Google Ads → spend, clicks, CPA
- LinkedIn Ads → spend, clicks, CPA
- Note in `/marketing/tracker.md`

**Output of this 10 min:** one sentence each week in the tracker:

> Week N: 80 visitors, 12 scans, 2 payments (€398), CPA €125, outbound reply rate 9%, ads CPA €180. Kill LinkedIn Ads angle 3.

---

## Leading vs lagging indicators

### Leading (you can move this week)

- Number of outbound touches sent / day
- Number of blog posts published / week
- Number of ad variants A/B tested
- Bug fixes deployed
- Plausible goals configured correctly

### Lagging (results of the leading work, measured weekly)

- Scanner starts (organic + paid + outbound)
- Scanner completions (signal of product quality + audience fit)
- Paid conversions (€199 purchases)
- Organic impressions in GSC
- Waitlist signups
- Outbound reply rate
- NPS / customer feedback

**Rule of focus:** if a lagging metric is bad, look at the leading metrics that feed it. You don't fix "no sales this week" — you fix "I sent 0 outbound emails this week".

---

## Kill criteria per channel

Trigger these on Monday check-in.

| Channel | Kill condition | Action |
|---|---|---|
| Google Ads (any ad group) | CPA > €150 after 50 clicks | Pause that ad group, iterate copy, relaunch Day 14 |
| LinkedIn Ads (any angle) | CTR < 0.3% after 10,000 impressions | Kill the creative, keep the audience |
| LinkedIn Ads (any audience) | CPL > €80 after 20 clicks | Pause that audience |
| Outbound email | Reply rate < 3% on 100 emails | Rewrite subject + Touch 3 body |
| Outbound LinkedIn | Accept rate < 20% on 40 connects | Rewrite Touch 1 note |
| Outbound overall | 0 conversations with intent after 100 contacts | Re-check ICP; maybe wrong personas or wrong industries |
| Organic content | 0 organic clicks on 3 LinkedIn articles after 14 days | Content angle is wrong — swap topic bucket |

---

## What "working" looks like by end of Day 20

Realistic range (no exaggeration):

| Metric | Floor (red) | Target (green) | Stretch |
|---|---|---|---|
| Scanner starts | < 30 | 80-150 | 250+ |
| Scanner completions | < 10 | 25-50 | 80+ |
| Plausible visitors (all sources) | < 200 | 500-1,000 | 2,000+ |
| Waitlist signups | < 5 | 15-30 | 50+ |
| Outbound conversations | < 3 | 5-10 | 15+ |
| **Paid customers** | **0** | **1-3** | **5+** |
| Revenue | €0 | €199-€597 | €995+ |
| CPA on paid (if conversions) | > €300 | €100-€200 | < €80 |

If you end the 20 days with 2-3 paid customers, paid CAC <€200, and the outbound reply rate ≥8% — this sprint worked. Continue.

If you end with 0 paid customers AND outbound reply rate < 5% AND ads CPA > €300 AND organic impressions flat — the ICP is wrong, not the execution. Revisit personas.

---

## Optional: GA4 migration path (Q3 2026)

You'll want GA4 if:
- You want to see funnel drop-off step-by-step (scan_started → scan_completed → paywall_shown → checkout → payment)
- You want audience cohorts for retargeting
- You want to connect to Google Ads for conversion-based bidding

**Effort:** ~2 hours
1. Create GA4 property → get Measurement ID `G-XXXXXXXXXX`
2. Add `gtag.js` snippet to `app/layout.jsx` (next to Plausible, not replacing it)
3. Update `Analytics._send()` to fire both `plausible()` and `gtag('event', ...)`
4. In GA4, mark `payment_completed` as conversion, attach €199 value

Defer until you have traffic worth analysing (500+ weekly visitors).

---

## One metric to stare at

If you only track one thing: **Plausible → Goals → payment_completed, last 7 days.**

Everything else is leading or diagnostic. That number is the business.
