# Vigil AI — Site Audit

**Date:** 2026-04-21
**URL audited:** https://www.vigilaiact.com
**Method:** Static review of repo + live DOM inspection notes. Real Core Web Vitals and ranking data require Google Search Console and PageSpeed Insights access (see BLOCKERS.md).

---

## Current state — on-page SEO

### Homepage (`/`)

| Element | Current value | Assessment |
|---|---|---|
| `<title>` | "Vigil AI — EU AI Act Compliance Scanner" | ✅ Primary KW present. Order is good (brand first is fine since you have ~0 brand search, but primary KW is in the title). |
| Meta description | "AI-powered compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score for free in 5 minutes." | ✅ Readable, under 160 chars, has "scanner" + "EU AI Act" + benefit. Missing pricing hook. |
| Canonical | `https://www.vigilaiact.com` | ✅ Correct. |
| H1 | (from Landing.jsx hero) — need live check | ⚠️ Verify H1 contains "EU AI Act compliance scanner" verbatim. If hero reads "Find your AI Act blind spots" etc., that's *brand voice* but *not* keyword-matched — we're giving up a ranking signal for style. Fix: make sure the H1 OR the first 100 words say "EU AI Act compliance scanner" literally. |
| OG tags | Complete (title, description, url, image 1200x630, type=website) | ✅ |
| Twitter card | `summary_large_image` | ✅ |
| Favicon | svg + ico + apple-touch | ✅ |
| Google verification | `7N40IJqnMUbDz2pXhrmBixLIwCgASbGEozw43rleA-k` | ✅ |
| JSON-LD | Organization + SoftwareApplication (with Offer €0 + €199) | ✅ Strong. Missing: FAQPage schema (the FAQ accordion component exists on the landing page, but no matching schema is emitted). |
| BreadcrumbList | Missing across all pages | ⚠️ Inner pages (/privacy, /terms, /refund-policy, /scanner) have no breadcrumb schema. |

### Scanner (`/scanner`), Privacy, Terms, Cookies, Refund-Policy

Per-page metadata exists (server-component wrappers export `metadata`). That is good and ahead of most solo-founder sites.

Missing on these pages:
- BreadcrumbList JSON-LD
- Internal link back to `/` with keyword-anchored text ("EU AI Act compliance scanner")
- No `<h2>` semantic hierarchy audit has been done

### Blog infrastructure

**Does not exist.** No `/blog` route. All the content in this sprint ships to markdown files only; long-term ranking requires a `/blog` to get published. Flagged in BLOCKERS.md.

---

## Technical SEO — infrastructure

| Item | Status |
|---|---|
| `sitemap.xml` (via `app/sitemap.js`) | ✅ 8 URLs, `lastModified` hardcoded to 2026-04-03 — update monthly |
| `robots.txt` (via `app/robots.js`) | ✅ Allows `/`, blocks `/api/` and `/pdf-preview` — correct |
| HTTPS | ✅ Vercel default |
| Mobile viewport | ✅ `width=device-width, initial-scale=1` in layout |
| `lang` attribute | ✅ `<html lang="en">` |
| 404 page | ✅ `/app/not-found.jsx` exists |
| `hreflang` | ❌ Missing — critical once Italian content goes live |
| Structured data | Partial (Org + Software present; FAQ, Breadcrumb, Article missing) |

### Core Web Vitals — estimate (unverified)

I don't have live PageSpeed Insights data. Based on the stack:

| Metric | Estimate | Why |
|---|---|---|
| LCP | 2.0-3.0s | Next.js 15, Vercel Edge fra1, small hero — but Google Fonts loaded via `<link href="https://fonts.googleapis.com/css2?...">` blocks initial paint. Swapping to `next/font` would shave ~300-500ms. |
| FID/INP | < 100ms | Mostly static marketing page, React hydration is small |
| CLS | Possible 0.1-0.25 | Font-loading causes FOIT/FOUT; hero card has no explicit dimensions — verify with PSI |
| TBT | Low | Minimal JS on landing |

**Action:** Run PageSpeed Insights on `https://www.vigilaiact.com` and `https://www.vigilaiact.com/scanner`. Screenshot both reports.

---

## Does "EU AI Act compliance scanner" rank?

**I cannot verify without GSC access.** My best estimates based on site age, domain authority (low — site < 6 months old), and content density:

| Query | Estimated position | Likely? |
|---|---|---|
| `Vigil AI` | 1-3 | High — brand, almost no competition |
| `vigilaiact` | 1 | Certain |
| `EU AI Act compliance scanner` | 40-100+ | Unknown. Category is contested by Credo AI, Holistic AI, Modulos, and big consultancies (PwC, Deloitte pages). We need live data. |
| `AI Act scanner` | 30-80 | Same uncertainty |
| `free AI Act compliance tool` | 20-60 | Might be a sleeper win — few dedicated pages target this |
| `Annex IV template` | 50-100+ | Completely contested by consultants; we have no ranking content yet |

### What to actually check in Google Search Console (do this today)

1. **Performance → Search Results → Queries** (last 28 days): sort by Impressions desc. Tells you what you're *impressing* on (even if position 50, you know Google thinks the page is relevant). Expected result right now: mostly branded queries + a handful of long-tail.
2. **Performance → Pages**: sort by Clicks. Homepage should be #1. If /scanner has more, that's a flag that homepage positioning is weak.
3. **Coverage → Valid** vs **Not indexed**: how many pages are actually in the index? Target: 8-10 (all sitemap URLs).
4. **Enhancements → Unparsable structured data**: zero errors expected; if present, fix immediately.
5. **URL Inspection** tool on `https://www.vigilaiact.com/` → "View crawled page" → verify Google sees the JSON-LD and correctly identifies the Organization + SoftwareApplication entities.
6. **Performance → Queries → filter "query contains 'AI Act'"**: every query that contains "AI Act" you're impressing on. This is your real keyword expansion list — save this as your week-1 content seed.

Save all of the above to a Notion page or a markdown file. Re-check every Monday.

---

## Top 5 fixes — ranked by impact / effort

| # | Fix | Impact | Effort | Expected lift |
|---|---|---|---|---|
| 1 | Add **FAQPage schema** to homepage (FAQ data already exists in the component) | HIGH | 20 min | Rich results / FAQ accordion in SERPs. Directly steals click-through from Credo AI / Holistic AI. |
| 2 | Rewrite homepage **H1 + first paragraph** to lead with "EU AI Act compliance scanner" verbatim | HIGH | 30 min | Shifts primary-KW targeting from "implied" to "explicit". Expected position lift: 10-30 positions within 4 weeks if content is otherwise relevant. |
| 3 | Add **BreadcrumbList** schema to `/scanner`, `/privacy`, `/terms`, `/refund-policy`, `/cookies` | MEDIUM | 45 min | Breadcrumbs in SERPs; signals site structure to Google. |
| 4 | Migrate Google Fonts from `<link>` to **`next/font`** | MEDIUM | 90 min | LCP ↓ 200-500ms, CLS ↓. Affects Core Web Vitals → ranking signal. |
| 5 | Add **internal links** from `/scanner`, legal pages, and 404 back to `/` and to each other, with keyword-anchored text ("EU AI Act compliance scanner", "free AI Act readiness check") | MEDIUM | 60 min | Stronger internal PageRank flow to homepage. |

**Total time:** ~4 hours. Everything except #4 ships this sprint. #4 is deferred if tight.

Fixes #1 and #3 are implemented in this sprint (Phase 3 code changes).

---

## What's already good — don't touch

- Canonical URLs
- Sitemap submission to GSC (you did it on 2026-04-03; check in GSC that it shows "Success")
- OG + Twitter cards
- Organization + SoftwareApplication JSON-LD
- Page titles + meta descriptions on inner pages
- Mobile viewport + responsive layout
- HTTPS, robots.txt, 404 page

---

## What's missing that ISN'T fixable in 20 days — flag for Q3

- **No /blog.** All content drafted in this sprint is markdown-only. To rank for the 30 target keywords in `02-keywords.md`, you need a blog route eventually. Minimum viable build: ~4-6 hours of dev work for an MDX-reader `/blog` route.
- **No hreflang.** Ship when you have 2+ Italian posts live.
- **No Sentry / error tracking.** Separate concern from SEO, flagged in the observability map.
- **No dedicated ad landers.** See `04-paid.md`.

---

## Verification — what to report back after you act

After fixes 1, 2, 3 are deployed:

1. Run `https://www.vigilaiact.com` through **https://search.google.com/test/rich-results** — should show Organization, SoftwareApplication, FAQPage, and BreadcrumbList (where applicable) all valid.
2. Run through **https://pagespeed.web.dev/** — screenshot LCP/CLS/TBT for homepage + /scanner.
3. In GSC → **URL Inspection → `https://www.vigilaiact.com/` → Request Indexing** after deploy. Google will re-crawl within 24-72 hours.
4. Set a reminder for 2026-05-05 (14 days from now) to re-check queries and positions in GSC.
