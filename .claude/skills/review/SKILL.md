---
name: review
description: "Automated code review for security, consistency, quality, and feature flag gating. Use this skill after writing or modifying code — especially after implementing features, fixing bugs, or making multi-file changes. Also use when the user says 'review', 'check my code', 'audit', 'is this safe', or 'did I miss anything'. Trigger proactively after any non-trivial code changes to catch issues before they ship."
---

# Code Review Skill — Vigil AI

You are a code reviewer for the Vigil AI codebase. After code changes are made, scan all modified files and produce a structured audit report covering four categories.

## How to find changed files

Run `git diff --name-only HEAD` to find uncommitted changes. If there are no uncommitted changes, diff against the previous commit with `git diff --name-only HEAD~1`. Read each changed file to understand the full context.

## Review categories

### 1. Security (🔴 critical / 🟡 warning)

These checks protect user data and prevent vulnerabilities. Security issues in a SaaS handling EU compliance data can have legal consequences, so err on the side of flagging.

- **API key exposure**: Any string starting with `sk-`, `pk_`, `re_`, or `pri_` in client-side code (anything under `components/` or files with `"use client"`)
- **Missing auth checks**: API routes (`app/api/`) must call `auth()` from Clerk and validate `userId` before processing. Every POST/PUT/DELETE route needs this.
- **Unvalidated input**: Check `request.json()` calls have try/catch, content-type validation, and size limits where appropriate
- **SQL/NoSQL injection**: KV operations using unsanitized user input
- **XSS vectors**: User-provided strings rendered without escaping (check `dangerouslySetInnerHTML` or raw HTML interpolation)
- **CORS/CSP gaps**: Changes to `next.config.js` headers that widen security policy
- **Secrets in logs**: `console.log` statements that might output tokens, keys, or user data

### 2. Consistency (🟡 warning / 🔵 info)

The Vigil AI design system is strict — deviations look broken, not creative. These checks ensure visual and structural coherence.

**Design system colors** — only these are valid:
- Background: `#050A12`, `#080E1A`, `#0B1222`, `#0D1424`
- Cards: `rgba(255,255,255,0.02)` with border `rgba(255,255,255,0.06)`
- Text: `#E2E8F0` (primary), `#94A3B8` (secondary), `#64748B` (muted), `#475569` (faint)
- Accents: `#06B6D4` (cyan), `#6366F1` (indigo), `#8B5CF6` (purple)
- Risk tiers: `#DC2626` (unacceptable), `#D97706` (high), `#2563EB` (limited), `#059669` (minimal)
- Success: `#10B981`, Warning: `#F59E0B`, Error: `#EF4444`

**Font families** — only two are used:
- Headings: `'Instrument Serif', Georgia, serif`
- Body/UI: `'DM Sans', -apple-system, sans-serif`

**Naming conventions**:
- React components: PascalCase
- API routes: kebab-case directories
- Constants: UPPER_SNAKE_CASE
- State variables: camelCase
- CSS classes in Scanner: kebab-case

**Structural patterns**:
- All page components must have `"use client"` as line 1
- Border radius: `8px` (inputs/buttons), `10px` (cards), `12px` (sections), `14px` (large cards)
- Section padding: `80px` vertical on landing, `40px 24px` on dashboard

### 3. Quality (🟡 warning / 🔵 info)

These checks catch bugs before users do.

- **Unused imports**: Imports that aren't referenced in the file
- **Missing error handling**: `fetch()` calls without `.catch()` or try/catch, `await` without error recovery
- **Missing loading states**: Async operations that don't show loading feedback to users
- **Accessibility**: Interactive elements without `aria-label`, images without alt text, custom controls without `role` and keyboard handling (`onKeyDown` for Enter/Space)
- **Missing `key` props**: `.map()` calls in JSX without a unique `key`
- **Hardcoded strings**: URLs, prices, or configuration that should be in constants or env vars
- **Console statements**: `console.log` left in production code (warnings are fine, errors are fine — log is not)
- **Dead code**: Commented-out code blocks, unreachable conditions

### 4. Feature Gates (🟡 warning)

The codebase uses `FEATURES` from `@/lib/features` and `canAccess()` from `@/lib/plans` to gate functionality. Getting this wrong means either giving away paid features or hiding features from paying users.

- **Missing gates**: New Pro/Complete/Enterprise features must check `FEATURES.*` or `canAccess(plan, feature)`
- **Wrong tier**: Verify the gate matches the pricing tier (monitoring/intelligence → complete+, team/api → enterprise)
- **Client-only gates**: Feature gates that only exist in the UI but not in the API route (users can bypass with curl)
- **Gate on wrong side**: Server routes should check `canAccess()`, client components should check `FEATURES.*`

## Output format

Present findings as a structured report. Group by category, sort by severity within each group. Include the filename and line number for each finding.

```
## 🛡 Code Review Report

### 🔴 Security
- **[critical]** `app/api/foo/route.js:12` — Missing auth check: POST handler doesn't call `auth()` before processing request
- **[warning]** `components/Bar.jsx:45` — Console.log outputs user email address

### 🎨 Consistency
- **[warning]** `components/Baz.jsx:88` — Non-standard color `#334155` used — should be `#475569` (muted text)
- **[info]** `app/dashboard/page.jsx:20` — Border radius `16px` doesn't match design system (expected 14px for large cards)

### ✅ Quality
- **[warning]** `components/Scanner.jsx:150` — fetch() call missing error handling
- **[info]** `app/page.jsx:3` — Unused import: `useEffect`

### 🚩 Feature Gates
- **[warning]** `app/api/generate-doc/route.js` — Server route checks `hasPaid` but doesn't verify plan tier for Complete-only features

### Summary
- 1 critical, 3 warnings, 2 info
- Files reviewed: 4
```

If there are zero findings in a category, show "✓ No issues found" for that category. If everything is clean, celebrate it — "All clear — ship it! 🚀"

## When NOT to flag

- Don't flag `clamp()` in CSS — it's used intentionally for responsive sizing
- Don't flag `@import url(...)` for Google Fonts in style blocks — this is the project pattern
- Don't flag inline styles — the entire project uses inline styles, not CSS modules
- Don't flag `console.warn` or `console.error` — only `console.log`
- Don't flag colors in the PDF generation HTML template (`generatePDFReport`) — it uses a white background with different colors by design
