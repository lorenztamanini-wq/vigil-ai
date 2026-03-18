# Vigil AI — EU AI Act Compliance Scanner

Production-ready Next.js project for deployment to Vercel.

## Quick Deploy

### 1. Prerequisites
- [Node.js](https://nodejs.org) 18+
- [Vercel CLI](https://vercel.com/docs/cli) or a Vercel account
- [Anthropic API key](https://console.anthropic.com)
- [LemonSqueezy account](https://lemonsqueezy.com) (for payments)

### 2. Local Development
```bash
git clone <your-repo>
cd vigil-ai
npm install
cp .env.local.example .env.local
# Edit .env.local — add your ANTHROPIC_API_KEY
npm run dev
```
Visit http://localhost:3000

### 3. Set Up LemonSqueezy
1. Create a LemonSqueezy account
2. Create a product: **"VIGIL AI — Assessment Report"** at **€199** (one-time payment)
3. Enable **Overlay mode** in product settings
4. Copy the checkout URL
5. In `components/Scanner.jsx`, replace `LEMONSQUEEZY_CHECKOUT_URL` (~line 107) with your URL

### 4. Deploy to Vercel
```bash
vercel --prod
```
Or connect your GitHub repo in the Vercel dashboard.

**Environment variables to set in Vercel:**
| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `RATE_LIMIT_MAX_CLASSIFY` | No | Max scans per IP per day (default: 5) |
| `RATE_LIMIT_MAX_DEEPDIVE` | No | Max deep dives per IP per day (default: 10) |
| `RATE_LIMIT_WINDOW_HOURS` | No | Rate limit window (default: 24) |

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
├── privacy/page.jsx        Privacy Policy (/privacy)
├── terms/page.jsx          Terms of Service (/terms)
├── cookies/page.jsx        Cookie Policy (/cookies)
├── not-found.jsx           404 page
└── api/
    ├── classify/route.js   Anthropic proxy + rate limit (POST)
    ├── deep-dive/route.js  Anthropic proxy + rate limit (POST)
    └── leads/route.js      Email capture endpoint (POST)

components/                 Client-side React components
lib/rate-limit.js           In-memory rate limiter
```

### Security
- **API key is server-side only** — never exposed to the browser
- **Rate limiting** — per-IP sliding window on all API routes
- **Input validation** — system count capped at 20, required fields checked
- **CSP headers** — configured in next.config.js
- **No browser storage** — all state in React useState

### Analytics Consent
Analytics events only fire after the user accepts cookies via the consent banner. The `vigil_consent` cookie persists the choice across pages and sessions. Declining sets `vigil_consent_declined` to suppress the banner without enabling tracking.

## Rate Limits (defaults)
| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/classify` | 5 requests | 24 hours |
| `/api/deep-dive` | 10 requests | 24 hours |
| `/api/leads` | 3 submissions | 24 hours |

The in-memory rate limiter resets on redeploy. For production scale, swap `lib/rate-limit.js` for [Upstash Redis](https://upstash.com/) or Vercel KV.

## Pricing Tiers
| Tier | Price | Gating |
|------|-------|--------|
| Discovery | Free | Up to 3 systems, no PDF, no deep dive |
| Assessment | €199 one-time | Unlimited systems, PDF report, Annex IV deep dives |
| Professional | €499/mo | Coming soon (waitlist) |
| Enterprise | Custom | Coming soon (waitlist) |

## Wiring Up Email Collection
The `/api/leads` endpoint currently logs captured emails to Vercel function logs. To connect a real email service, edit `app/api/leads/route.js` and add your provider's API call (Resend, Mailchimp, ConvertKit, etc).

## Legal Pages
Last updated: 3 March 2026. Update `LAST_UPDATED` in each legal component when copy changes.
