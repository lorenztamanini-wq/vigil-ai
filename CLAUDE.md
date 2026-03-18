# CLAUDE.md — Vigil AI Deployment Guide

## What This Project Is

Vigil AI is a Next.js 14 (App Router) web app — an EU AI Act compliance scanner for mid-market companies. Users scan their AI systems, get risk classifications via Claude API, and can purchase a €199 Assessment report.

The entire codebase was built in Claude.ai chat sessions and has never been `next build`-ed. Your first job is to get it building and running.

## Project Structure

```
vigil-ai/
├── package.json
├── next.config.js
├── vercel.json
├── .env.local.example    ← copy to .env.local, add ANTHROPIC_API_KEY
├── app/
│   ├── layout.jsx        ← root layout (metadata)
│   ├── page.jsx          ← landing page (imports from components/)
│   ├── scanner/page.jsx  ← scanner
│   ├── privacy/page.jsx
│   ├── terms/page.jsx
│   ├── cookies/page.jsx
│   ├── not-found.jsx     ← 404
│   └── api/
│       ├── classify/route.js   ← Anthropic proxy + rate limit
│       ├── deep-dive/route.js  ← Anthropic proxy + rate limit
│       └── leads/route.js      ← email capture (currently logs only)
├── components/
│   ├── Landing.jsx       ← marketing landing page (~960 lines)
│   ├── Scanner.jsx       ← core scanner app (~1200 lines)
│   ├── Privacy.jsx
│   ├── Terms.jsx
│   ├── Cookies.jsx
│   └── NotFound.jsx
├── lib/
│   └── rate-limit.js     ← in-memory sliding window rate limiter
└── public/               ← NEEDS CREATING — add og-image.png, favicon.ico
```

## Step 1: Get It Building

```bash
npm install
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
npm run dev
```

**Likely issues to fix:**
- Import paths: page wrappers use `@/components/Scanner` etc. — verify `@` alias resolves (next.config.js or jsconfig.json may need a `paths` config)
- All components in `components/` have `"use client";` as line 1 — required for App Router
- The `useRef` import may be missing in Scanner.jsx (it uses `containerRef = useRef(null)`) — ensure `useRef` is in the React import
- Google Fonts: components use `@import url(...)` inside `<style>` blocks — this works but Next.js may warn. It's fine for now.
- No `public/` directory exists yet — create it and add favicon + OG image

## Step 2: Fix Build Errors

Run `next build` and fix whatever breaks. Common things:
- Missing imports (useState, useEffect, useRef all used in Scanner)
- The `@` path alias — may need a `jsconfig.json`:
  ```json
  { "compilerOptions": { "paths": { "@/*": ["./*"] } } }
  ```
- Any SSR issues with `window` or `document` references — all components are `"use client"` so should be fine, but double-check

## Step 3: Test Core Flows

With `npm run dev` running:

1. **Landing page** (http://localhost:3000)
   - Cookie consent banner appears after 1.5s
   - Countdown timer shows correct days until Aug 2, 2026
   - "Start Free Scan" links navigate to /scanner
   - Pricing shows Discovery (€0) and Assessment (€199)
   - FAQ accordion works
   - Mobile: hamburger menu works at <768px

2. **Scanner** (http://localhost:3000/scanner)
   - Step 0: Company setup — all fields validate
   - Step 1: System selection — 3-system limit triggers paywall for free users
   - Step 2: System details — toggles and descriptions work
   - Step 3: "Analyse" button calls /api/classify → returns risk classification
   - Results: risk badges, readiness score, system cards expand
   - PDF button shows "🔒 Unlock Full Report — €199" for free users
   - Deep dive shows paywall for free users
   - Lead capture card appears in results (email input + subscribe)

3. **API routes** — test with curl:
   ```bash
   curl -X POST http://localhost:3000/api/classify \
     -H "Content-Type: application/json" \
     -d '{"systems":[{"name":"ChatGPT","category":"Generative AI","desc":"Customer support"}],"companyInfo":{"name":"Test Co","industry":"Technology","size":"50-249","euPresence":"Yes"}}'
   ```

4. **Legal pages** — /privacy, /terms, /cookies all render with correct navigation

## Step 4: Set Up Public Assets

Create `public/` directory and add:
- `favicon.svg` or convert to `favicon.ico` (provided as SVG)
- `og-image.png` (convert provided SVG to 1200x630 PNG)
- `apple-touch-icon.png` (180x180, use favicon as base)

Update `app/layout.jsx` to reference them:
```jsx
export const metadata = {
  // ... existing metadata ...
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    // ... existing OG ...
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Vigil AI — EU AI Act Compliance Scanner" }],
  },
};
```

## Step 5: Wire Up Email Collection

The `/api/leads/route.js` currently just `console.log()`s captured emails. Wire up Resend (free tier, 3K emails/mo):

```bash
npm install resend
```

In `.env.local` add: `RESEND_API_KEY=re_...`

In `app/api/leads/route.js`, replace the console.log with:
```javascript
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);

// Inside the POST handler, after validation:
await resend.contacts.create({
  email,
  audienceId: "YOUR_AUDIENCE_ID", // create in Resend dashboard
  unsubscribed: false,
});
```

## Step 6: Wire Up Analytics

Pick ONE provider. Recommendation: **Plausible** (EU-hosted, GDPR-friendly, €9/mo) or **PostHog** (free tier, 1M events).

Both the Landing and Scanner components have an `Analytics._send()` method that's currently a no-op. Update it:

**For Plausible:**
Add `<script defer data-domain="vigil-ai.eu" src="https://plausible.io/js/script.js"></script>` to layout.jsx head, then:
```javascript
_send(payload) {
  if (typeof window !== "undefined" && window.plausible) {
    window.plausible(payload.event, { props: payload.props });
  }
}
```

**For PostHog:**
```javascript
_send(payload) {
  if (typeof window !== "undefined" && window.posthog) {
    window.posthog.capture(payload.event, payload.props);
  }
}
```

**Important:** Analytics only fires when `vigil_consent` cookie is set to `true` (after user accepts cookie banner). This is correct and GDPR-compliant. Don't bypass it.

## Step 7: LemonSqueezy Setup

1. The checkout URL is in `components/Scanner.jsx` (~line 108):
   ```javascript
   const LEMONSQUEEZY_CHECKOUT_URL = "https://YOUR_STORE.lemonsqueezy.com/checkout/buy/YOUR_VARIANT_ID";
   ```
2. Replace with the real URL from LemonSqueezy dashboard
3. Test in LemonSqueezy test mode first
4. The payment success is detected via `window.addEventListener("message", ...)` listening for `Checkout.Success`

## Step 8: Deploy to Vercel

```bash
# If not already a git repo:
git init
git add .
git commit -m "Initial deploy"

# Push to GitHub, then in Vercel:
# 1. Import repo
# 2. Framework: Next.js (auto-detected)
# 3. Environment variables:
#    ANTHROPIC_API_KEY=sk-ant-...
#    RESEND_API_KEY=re_... (if wired up)
#    RATE_LIMIT_MAX_CLASSIFY=5
#    RATE_LIMIT_MAX_DEEPDIVE=10

vercel --prod
```

Then add domain: Vercel Dashboard → Settings → Domains → `vigil-ai.eu`

## Design System (do not change)

- Background: #050A12 / Cards: rgba(255,255,255,0.02) / Border: rgba(255,255,255,0.06)
- Text: #E2E8F0 (primary) / #94A3B8 (secondary) / #64748B (muted)
- Cyan CTA: #06B6D4 / Indigo: #6366F1 / Purple: #8B5CF6
- Risk tiers: Unacceptable #DC2626 / High #D97706 / Limited #2563EB / Minimal #059669
- Fonts: 'Instrument Serif' (headings) / 'DM Sans' (body) — loaded via @import in each component
- Card radius: 14px / Spacing: 80px section padding

## Security Notes

- Anthropic API key is ONLY in server-side route handlers (`app/api/*/route.js`). Never expose it client-side.
- Rate limiting: 5 classify/day, 10 deep-dive/day, 3 leads/day per IP. In-memory — resets on redeploy. Replace with Upstash Redis for production scale.
- CSP headers configured in next.config.js — allow LemonSqueezy + cdnjs + Google Fonts.
- Cookie consent gates all analytics. The `vigil_consent` cookie is shared across pages.

## Known Limitations

- Rate limiter is in-memory (resets on cold start). Fine for launch, swap to Redis later.
- LemonSqueezy payment verified client-side only (postMessage). Add a webhook endpoint for server-side verification within first week.
- Email capture logs to console — needs a real provider (see Step 5).
- No error monitoring — add Sentry free tier after launch.
- The landing page waitlist submit is mocked with setTimeout — wire to same email service as leads.
