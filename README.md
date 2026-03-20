# Vigil AI — EU AI Act Compliance Scanner

Production-ready Next.js project for deployment to Vercel.

## Quick Deploy

### 1. Prerequisites
- [Node.js](https://nodejs.org) 18+
- [Vercel CLI](https://vercel.com/docs/cli) or a Vercel account
- [Anthropic API key](https://console.anthropic.com)
- [Paddle account](https://paddle.com) (for payments)
- [Clerk account](https://clerk.com) (for authentication)

### 2. Local Development
```bash
git clone <your-repo>
cd vigil-ai
npm install
cp .env.local.example .env.local
# Edit .env.local — add your keys
npm run dev
```
Visit http://localhost:3000

### 3. Set Up Paddle
1. Create a Paddle account and complete business verification
2. Create a product: **"VIGIL AI — Assessment Report"** at **€199** (one-time payment, EUR)
3. Copy the **Client-side token** from Developer Tools → Authentication
4. Copy the **Price ID** from your product's pricing
5. Set the following environment variables:
   - `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` — your client token (starts with `live_` or `test_`)
   - `NEXT_PUBLIC_PADDLE_PRICE_ID` — the price ID (starts with `pri_`)
   - `NEXT_PUBLIC_PADDLE_ENV` — `sandbox` for testing, `production` for live
   - `PADDLE_WEBHOOK_SECRET` — from Paddle → Developer Tools → Notifications

### 4. Deploy to Vercel
```bash
vercel --prod
```
Or connect your GitHub repo in the Vercel dashboard.

**Environment variables to set in Vercel:**
| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Yes | Paddle client-side token |
| `NEXT_PUBLIC_PADDLE_PRICE_ID` | Yes | Paddle price ID |
| `NEXT_PUBLIC_PADDLE_ENV` | Yes | `sandbox` or `production` |
| `PADDLE_WEBHOOK_SECRET` | Yes | Paddle webhook signing secret |
| `KV_REST_API_URL` | Yes | Vercel KV (Redis) URL |
| `KV_REST_API_TOKEN` | Yes | Vercel KV token |
| `RESEND_API_KEY` | No | Resend API key for email capture |
| `RATE_LIMIT_MAX_CLASSIFY` | No | Max scans per IP per day (default: 5) |
| `RATE_LIMIT_MAX_DEEPDIVE` | No | Max deep dives per IP per day (default: 10) |

### 5. Configure Domain
1. In Vercel: Settings → Domains → Add `vigil-ai.eu`
2. Update DNS records as instructed by Vercel
3. SSL is automatic

## Architecture

```
app/
├── layout.jsx              Root layout (metadata, viewport)
├── page.jsx                Landing page (/)
├── scanner/page.jsx        Scanner (/scanner)
├── dashboard/page.jsx      User dashboard (/dashboard)
├── account/page.jsx        Account settings (/account)
├── privacy/page.jsx        Privacy Policy (/privacy)
├── terms/page.jsx          Terms of Service (/terms)
├── cookies/page.jsx        Cookie Policy (/cookies)
├── refund-policy/page.jsx  Refund Policy (/refund-policy)
├── not-found.jsx           404 page
└── api/
    ├── classify/route.js   Anthropic proxy + rate limit (POST)
    ├── deep-dive/route.js  Anthropic proxy + rate limit (POST)
    ├── leads/route.js      Email capture endpoint (POST)
    ├── save-scan/route.js  Save scan to KV (POST, auth required)
    ├── user-data/route.js  Get user data from KV (GET, auth required)
    ├── verify-purchase/    Verify payment status (POST, auth required)
    └── webhook/route.js    Paddle webhook receiver (POST)

components/                 Client-side React components
lib/rate-limit.js           Vercel KV rate limiter with in-memory fallback
```

### Security
- **API key is server-side only** — never exposed to the browser
- **Rate limiting** — per-IP via Vercel KV (Redis), with in-memory fallback for local dev
- **Input validation** — system count capped at 20, required fields checked
- **CSP headers** — configured in next.config.js (Paddle, Clerk, Anthropic, Plausible allowed)
- **Clerk auth** — middleware protects /dashboard, /account, and sensitive API routes
- **Paddle webhooks** — signature verification via PADDLE_WEBHOOK_SECRET

### Analytics Consent
Analytics events only fire after the user accepts cookies via the consent banner. The `vigil_consent` cookie persists the choice across pages and sessions. Declining sets `vigil_consent_declined` to suppress the banner without enabling tracking.

## Rate Limits (defaults)
| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/classify` | 5 requests | 24 hours |
| `/api/deep-dive` | 10 requests | 24 hours |
| `/api/leads` | 3 submissions | 24 hours |
| `/api/save-scan` | 20 requests | 24 hours |

## Pricing Tiers
| Tier | Price | Gating |
|------|-------|--------|
| Discovery | Free | Up to 3 systems, no PDF, no deep dive |
| Assessment | €199 one-time | Unlimited systems, PDF report, Annex IV deep dives |
| Professional | €499/mo | Coming soon (waitlist) |
| Enterprise | Custom | Coming soon (waitlist) |

## Legal Pages
Last updated: 20 March 2026. Update `LAST_UPDATED` in each legal component when copy changes.
