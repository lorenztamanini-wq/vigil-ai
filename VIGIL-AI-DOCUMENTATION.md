# VIGIL AI — Complete Technical Documentation

> Last updated: 2026-03-30
> Purpose: Full reference for any developer or AI assistant continuing work on this project.

---

## 1. What Is Vigil AI?

Vigil AI is an **EU AI Act compliance scanner** for mid-market companies. Built as a Next.js 14 (App Router) web app, it lets users:

1. Enter company details and select AI systems they use
2. Get AI-powered risk classifications (Unacceptable / High / Limited / Minimal) via Claude API
3. View readiness scores and compliance recommendations
4. Purchase a €199 Assessment Report for full Annex IV deep-dive analysis and PDF reports

**Live URL:** https://www.vigilaiact.com
**Vercel Project:** vigil-ai (auto-deploys from `main` branch)
**Region:** `fra1` (Frankfurt, EU-hosted)

---

## 2. Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 15.5.12 (App Router) | Full-stack React framework |
| Auth | Clerk (@clerk/nextjs ^7.0.5) | User authentication (sign-in/sign-up/session) |
| Payments | Paddle (@paddle/paddle-js ^1.6.2) | Checkout, EU VAT handling (Merchant of Record) |
| AI | Anthropic Claude API (claude-sonnet-4-20250514) | Risk classification + Annex IV analysis |
| Database | Vercel KV / Upstash Redis (@vercel/kv 3.0.0) | User data, scan history, purchase records, rate limiting |
| Email | Resend (resend 6.9.3) | Lead capture / contact list management |
| Analytics | Plausible | GDPR-friendly, cookie-consent gated |
| Hosting | Vercel | Auto-deploy from GitHub, serverless functions |
| Domain | Namecheap | vigilaiact.com DNS management |

---

## 3. Project Structure

```
vigil-ai-2/
├── package.json
├── next.config.js          ← CSP headers + manual .env.local loader
├── vercel.json             ← Region (fra1), function timeout (60s)
├── middleware.js            ← Clerk auth middleware (protects /dashboard, /account, /api/save-scan, /api/user-data, /api/verify-purchase)
├── jsconfig.json           ← Path alias: @/* → ./*
├── .env.local.example      ← All env vars template
│
├── app/
│   ├── layout.jsx          ← Root layout: ClerkProvider, metadata, Google Fonts, Plausible script
│   ├── page.jsx            ← Landing page (→ components/Landing.jsx)
│   ├── scanner/page.jsx    ← Scanner (→ components/Scanner.jsx)
│   ├── dashboard/
│   │   ├── page.jsx        ← User dashboard (compliance snapshot, scan history, action items)
│   │   ├── loading.jsx     ← Shimmer loading skeleton
│   │   └── scan/[id]/page.jsx ← Individual scan detail view
│   ├── account/page.jsx    ← Account settings page
│   ├── privacy/page.jsx    ← Privacy policy
│   ├── terms/page.jsx      ← Terms of service
│   ├── cookies/page.jsx    ← Cookie policy
│   ├── refund-policy/page.jsx ← Refund policy (required by Paddle)
│   ├── not-found.jsx       ← 404 page
│   ├── robots.js           ← Dynamic robots.txt
│   ├── sitemap.js          ← Dynamic sitemap.xml
│   ├── sign-in/[[...sign-in]]/page.jsx ← Clerk sign-in
│   ├── sign-up/[[...sign-up]]/page.jsx ← Clerk sign-up
│   ├── pdf-preview/        ← PDF preview route
│   │
│   └── api/
│       ├── classify/route.js       ← Anthropic: risk classification (rate limit 5/day/IP)
│       ├── deep-dive/route.js      ← Anthropic: Annex IV analysis (rate limit 10/day/IP)
│       ├── leads/route.js          ← Email capture → Resend (rate limit 3/day/IP)
│       ├── webhook/route.js        ← Paddle webhook: transaction.completed → KV
│       ├── save-scan/route.js      ← Save scan results to KV (authenticated)
│       ├── user-data/route.js      ← GET/POST user profile from KV (authenticated)
│       └── verify-purchase/route.js ← Check if user has paid (authenticated)
│
├── components/
│   ├── Scanner.jsx         ← Core scanner app (~110KB, multi-step wizard)
│   ├── Landing.jsx         ← Marketing landing page (~64KB)
│   ├── Privacy.jsx         ← Privacy policy content
│   ├── Terms.jsx           ← Terms of service content
│   ├── Cookies.jsx         ← Cookie policy content
│   ├── RefundPolicy.jsx    ← Refund policy content
│   └── NotFound.jsx        ← 404 page content
│
├── lib/
│   ├── rate-limit.js       ← Dual-mode rate limiter (KV in production, in-memory fallback)
│   └── sanitize.js         ← Prompt injection defense for LLM inputs
│
└── public/
    ├── favicon.svg
    ├── favicon.ico
    ├── apple-touch-icon.png
    └── og-image.png
```

---

## 4. Environment Variables

All environment variables with their purpose and where they're used:

### Required for core functionality:

| Variable | Example | Used In | Purpose |
|----------|---------|---------|---------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | api/classify, api/deep-dive | Claude API authentication |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_...` | Client-side (layout.jsx) | Clerk frontend auth |
| `CLERK_SECRET_KEY` | `sk_live_...` | middleware.js, api/webhook | Clerk server-side auth |

### Payments (Paddle):

| Variable | Example | Used In | Purpose |
|----------|---------|---------|---------|
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | `live_376e55541c...` | Scanner.jsx (client) | Paddle SDK initialization |
| `NEXT_PUBLIC_PADDLE_PRICE_ID` | `pri_01km452vzttd86r5hcf3ptvszx` | Scanner.jsx (client) | Price ID for checkout |
| `NEXT_PUBLIC_PADDLE_ENV` | `production` | Scanner.jsx (client) | `sandbox` or `production` |
| `PADDLE_WEBHOOK_SECRET` | `pdl_ntfset_...` | api/webhook | Webhook signature verification |

### Database (Vercel KV / Upstash Redis):

| Variable | Example | Used In | Purpose |
|----------|---------|---------|---------|
| `KV_REST_API_URL` | `https://...upstash.io` | rate-limit.js, api/* | Redis connection URL |
| `KV_REST_API_TOKEN` | `AaB...` | rate-limit.js, api/* | Redis auth token |

### Email (Resend):

| Variable | Example | Used In | Purpose |
|----------|---------|---------|---------|
| `RESEND_API_KEY` | `re_...` | api/leads | Resend API auth |
| `RESEND_AUDIENCE_ID` | `aud_...` | api/leads | Target audience for contacts |

### Rate Limiting (optional):

| Variable | Default | Purpose |
|----------|---------|---------|
| `RATE_LIMIT_MAX_CLASSIFY` | 5 | Max classify requests/IP/day |
| `RATE_LIMIT_MAX_DEEPDIVE` | 10 | Max deep-dive requests/IP/day |
| `RATE_LIMIT_WINDOW_HOURS` | 24 | Rate limit window in hours |

### Clerk URLs:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |

### Development:

| Variable | Default | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_DEV_UNLOCK` | `false` | Bypass payment gate locally |

---

## 5. External Service Connections

### 5.1 Clerk (Authentication)
- **Dashboard:** https://dashboard.clerk.com
- **Production instance domain:** vigilaiact.com
- **DNS records (Namecheap):**
  - CNAME `clerk` → `frontend-api.clerk.services`
  - CNAME `accounts` → `accounts.clerk.services`
  - CNAME `clkmail` → `mail.afx2je2nz6il.clerk.services`
  - CNAME `clk._domainkey` → `dkim1.afx2je2nz6il.clerk.services`
- **Protected routes:** `/dashboard(.*)`, `/account(.*)`, `/api/save-scan(.*)`, `/api/user-data(.*)`, `/api/verify-purchase(.*)`
- **Sign-in/up pages:** Custom catch-all routes at `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]`

### 5.2 Paddle (Payments)
- **Dashboard:** https://vendors.paddle.com (Live mode)
- **Product:** EU AI Act Assessment Report
- **Price:** €199, one-time, EUR (inc. VAT)
- **Price ID:** `pri_01km452vzttd86r5hcf3ptvszx`
- **Checkout:** Overlay mode, dark theme, triggered from Scanner.jsx
- **Approved domains:** `vigilaiact.com`, `www.vigilaiact.com` (preview URLs will NOT work)
- **Default Payment Link:** `https://www.vigilaiact.com/scanner`
- **Webhook URL:** `https://vigilaiact.com/api/webhook`
- **Webhook event:** `transaction.completed`
- **Integration:** Uses `@paddle/paddle-js` npm package (not CDN script)
- **Event handling:** Global `eventCallback` registered at `initializePaddle()` level (not inline in `Checkout.open()`) for reliable event capture
- **Payment verification:** Two-tier — `user:{clerkUserId}` (primary) + `purchase:{email}` (fallback with auto-linking)
- **Stale closure fix:** Uses local `paymentJustCompleted` flag to prevent `checkout.closed` from reopening paywall after successful payment

### 5.3 Anthropic (Claude AI)
- **API endpoint:** `https://api.anthropic.com/v1/messages`
- **Model:** `claude-sonnet-4-20250514`
- **Used for:**
  1. `/api/classify` — Risk classification of AI systems (max_tokens: 4000)
  2. `/api/deep-dive` — Annex IV compliance analysis (max_tokens: 4000)
- **Client timeout:** 120 seconds (API_TIMEOUT_MS)
- **Server timeout:** 60 seconds (Vercel Pro)
- **Input sanitization:** All user inputs sanitized via `lib/sanitize.js` before prompt injection

### 5.4 Vercel KV (Upstash Redis)
- **Purpose:** Persistent storage for user data, scan history, purchase records, and rate limiting
- **Data structures:**
  - `user:{clerkUserId}` — User profile: `{ scans: [], hasPaid, orderId, paidAt, email }`
  - `purchase:{email}` — Purchase flag with 365-day TTL
  - `ratelimit:classify:{ip}` — Rate limit counter with TTL
  - `ratelimit:deepdive:{ip}` — Rate limit counter with TTL
- **Fallback:** In-memory rate limiter when KV is unavailable (local dev)
- **Scan limit:** 50 scans per user (FIFO)

### 5.5 Resend (Email)
- **Purpose:** Lead capture / email list management
- **Endpoint:** `/api/leads` creates contacts in a Resend audience
- **Rate limit:** 3 submissions per IP per day

### 5.6 Plausible (Analytics)
- **Script:** Loaded in `layout.jsx` (`data-domain="vigilaiact.com"`)
- **GDPR gating:** Only fires when `vigil_consent` cookie is `true`
- **Integration:** Both Landing.jsx and Scanner.jsx have an `Analytics` module that calls `window.plausible(event, { props })`
- **Custom events tracked:** `scanner_start`, `paywall_checkout_clicked`, `checkout_error`, `scan_complete`, etc.

### 5.7 Vercel (Hosting)
- **Project:** vigil-ai
- **Plan:** Vercel Pro (upgraded 2026-03-29 for 60s function timeout)
- **GitHub repo:** github.com/vigilaiact-dot/vigil-ai
- **Auto-deploy:** Push to `main` triggers deployment
- **Region:** fra1 (Frankfurt)
- **Deployment Protection:** Preview deployments require Vercel Authentication (SSO). Production is public.
- **Function timeout:** 60 seconds (configured in vercel.json for all API routes)
- **Domains:**
  - `vigilaiact.com` (307 redirect → www.vigilaiact.com)
  - `www.vigilaiact.com` (primary, Production)
  - `vigil-ai-rho.vercel.app` (legacy Vercel subdomain)

### 5.8 Namecheap (Domain/DNS)
- **Domain:** vigilaiact.com
- **DNS records:**
  - Vercel: A/CNAME records for www.vigilaiact.com
  - Clerk: 4 CNAME records (clerk, accounts, clkmail, clk._domainkey)

---

## 6. Application Flows

### 6.1 Scanner Flow (Free Tier — Discovery)
1. User visits `/scanner`
2. **Step 0:** Enter company info (name, industry, size, EU presence)
3. **Step 1:** Select AI systems (max 3 for free tier)
4. **Step 2:** Fill in system details (toggles for rights impact, PII, autonomous decisions, etc.)
5. **Step 3:** Click "Analyse" → calls `/api/classify` → Claude API classifies each system
6. **Results:** Shows risk badges (color-coded), readiness score, system cards
7. **Paywalled features:** PDF report, Annex IV deep-dive, unlimited systems → shows €199 upgrade modal

### 6.2 Payment Flow
1. User clicks "Unlock Full Report — €199" in scanner results
2. Paywall modal hides (`display: none` while `checkoutLoading` is true)
3. `openCheckout()` in Scanner.jsx initializes Paddle via `@paddle/paddle-js`
4. Global event handler registered at SDK init level (not inline in `Checkout.open()`)
5. Paddle overlay opens (dark theme, email pre-filled from Clerk if logged in)
6. User pays → `checkout.completed` event fires → `handlePaddleSuccess()` unlocks UI immediately
7. `checkout.closed` event fires after → skips reopening paywall (local `paymentJustCompleted` flag)
8. Paddle sends `transaction.completed` webhook → `/api/webhook` verifies HMAC → stores in KV:
   - `purchase:{email}` = "1" (always, 365-day TTL)
   - `user:{clerkUserId}` = `{ hasPaid: true }` (if Clerk lookup succeeds)
9. On next page load, `/api/verify-purchase` confirms server-side (checks userId first, then email fallback)

### 6.3 Authentication Flow
1. Unauthenticated users can use scanner (free tier, no account needed)
2. Sign-in/up via Clerk (email or social login)
3. Authenticated users get: dashboard, scan history, saved results
4. Middleware protects `/dashboard`, `/account`, and data API routes

### 6.4 Scan Save Flow (Authenticated)
1. After scan completes, if user is signed in, results are POSTed to `/api/save-scan`
2. Stored in KV under `user:{clerkUserId}.scans[]` (max 50, FIFO)
3. Dashboard at `/dashboard` fetches via `/api/user-data` and displays history

---

## 7. Security

### Content Security Policy (CSP)
Defined in `next.config.js`, allows:
- **Scripts:** self, unsafe-inline, unsafe-eval, cdnjs.cloudflare.com, Paddle (cdn/sandbox/buy/checkout-service), profitwell.com, plausible.io, Clerk (*.clerk.accounts.dev, *.clerk.dev), *.vigilaiact.com
- **Styles:** self, unsafe-inline, Google Fonts, Clerk, Paddle, profitwell
- **Fonts:** self, fonts.gstatic.com
- **Images:** self, data, blob, Clerk (img.clerk.com), Paddle, profitwell, *.vigilaiact.com
- **Connect:** self, Anthropic API, Paddle (all domains), profitwell, Plausible, Clerk, *.vigilaiact.com
- **Frames:** Paddle (all domains), profitwell, Clerk, *.vigilaiact.com

### Other Security Headers
- HSTS with preload
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: camera/microphone/geolocation denied

### Rate Limiting
- Classify: 5/day/IP
- Deep-dive: 10/day/IP
- Leads: 3/day/IP
- Save-scan: 20/day/IP
- Persistent via Vercel KV, falls back to in-memory

### Prompt Injection Defense
- `lib/sanitize.js` strips injection patterns from all user inputs before Claude API calls
- Patterns removed: "ignore previous instructions", "you are now", "system:", `[INST]`/`[/INST]`, `<|im_start|>`, control characters

### Webhook Security
- Paddle webhook verified via HMAC-SHA256 signature
- 5-minute replay protection
- In-memory event deduplication

---

## 8. Design System (DO NOT CHANGE)

| Element | Value |
|---------|-------|
| Background | #050A12 |
| Card background | rgba(255,255,255,0.02) |
| Card border | rgba(255,255,255,0.06) |
| Primary text | #E2E8F0 |
| Secondary text | #94A3B8 |
| Muted text | #64748B |
| Cyan CTA | #06B6D4 |
| Indigo accent | #6366F1 |
| Purple accent | #8B5CF6 |
| Risk: Unacceptable | #DC2626 (red) |
| Risk: High | #D97706 (amber) |
| Risk: Limited | #2563EB (blue) |
| Risk: Minimal | #059669 (green) |
| Heading font | Instrument Serif (Google Fonts @import) |
| Body font | DM Sans (Google Fonts @import) |
| Card radius | 14px |
| Section padding | 80px |

---

## 9. Known Limitations & Future Work

### Current Limitations
- No error monitoring (should add Sentry)
- Landing page waitlist submit is mocked with setTimeout
- Rate limiter falls back to in-memory on KV failure (resets on cold start)
- Console debug logging for Paddle events is still enabled (remove `[paddle]` logs before final launch)
- Favicon missing `sizes` and `type` fields in manifest (minor console warnings)

### Fixed in 2026-03-30 session
1. **Paddle checkout hidden behind paywall modal** — modal now uses `display: none` when checkout is loading
2. **Paddle event callback not firing** — moved from inline `Checkout.open()` callback to global `initializePaddle()` level
3. **Stale closure reopening paywall after payment** — added `paymentJustCompleted` local flag
4. **Payment verification failing for some users** — `verify-purchase` now checks `purchase:{email}` as fallback when `user:{userId}` lookup fails
5. **Deep-dive timeout** — Vercel Pro upgrade (60s), client timeout raised to 120s

### Recommended Next Steps
1. **Add Sentry** for error monitoring (free tier)
2. **Remove Paddle debug logging** — remove all `console.log("[paddle]")` lines before public launch
3. **Wire landing page waitlist** to Resend (same as leads API)
4. **Add Upstash Redis** directly if Vercel KV pricing becomes an issue
5. **Server-side PDF generation** for Assessment reports
6. **Stripe as backup payment provider** (Paddle is single point of failure)
7. **Internationalization** — the EU AI Act affects all EU member states

---

## 10. Local Development

```bash
# Clone and install
git clone https://github.com/vigilaiact-dot/vigil-ai.git
cd vigil-ai
npm install

# Set up environment
cp .env.local.example .env.local
# Edit .env.local and add at minimum:
#   ANTHROPIC_API_KEY=sk-ant-...
#   NEXT_PUBLIC_DEV_UNLOCK=true  (to bypass payment gate locally)

# Run dev server
npm run dev
# → http://localhost:3000

# Build for production
npm run build
npm start
```

### Without Vercel KV
Rate limiting falls back to in-memory automatically. Scan saving and purchase verification will gracefully degrade (return defaults).

### Without Clerk
The app works without Clerk keys in dev (keyless mode). Dashboard and account pages require Clerk.

### Without Paddle
Set `NEXT_PUBLIC_DEV_UNLOCK=true` to bypass payment gate. Checkout button will show an error if Paddle vars are missing.

---

## 11. Deployment

### Auto-Deploy
Push to `main` branch on GitHub → Vercel auto-deploys to production.

### Manual Deploy
```bash
git add .
git commit -m "Description of changes"
git push origin main
```

### Environment Variables on Vercel
Set in **Vercel → Project Settings → Environment Variables**. All `NEXT_PUBLIC_*` vars need all three environments (Production + Preview + Development). Secret keys (ANTHROPIC_API_KEY, CLERK_SECRET_KEY, PADDLE_WEBHOOK_SECRET) need Production + Preview only.

### Redeployment
After changing env vars, redeploy from **Vercel → Deployments → latest → ⋮ → Redeploy** (use existing build cache).
