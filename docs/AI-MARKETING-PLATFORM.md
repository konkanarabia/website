# AI SEO & Digital Marketing Platform (`/admin/marketing`)

An integrated, **draft-only** AI-powered SEO and digital marketing suite built directly inside `tours-travel-website` without modifying public website content, SEO metadata, `sitemap.xml`, `robots.txt`, booking APIs, or adding new `package.json` dependencies.

> **Entry points (Admin Login required):**
> - Direct: `https://konkanarabiahospitalitygroup.com/admin/marketing`
> - Website Admin sidebar (`/admin`) → **AI Marketing & SEO**
> - Executive Control Center (`/admin/overview`) → **AI Marketing & SEO Suite**
> - Header quick-nav buttons inside the suite: **← Website Admin** and **Live Site ↗**

---

## Safety & Isolation Model

- **Zero auto-publishing:** Public routes (`/`, `/destinations`, `/hospitality`, `/pednecar`, `/blog`, `/robots.txt`, `/sitemap.xml`, etc.) never display drafts from `/admin/marketing` automatically. Approved content is exported (CSV with UTF-8 BOM for Excel, JSON, Markdown, or copy-to-clipboard) for manual review/publishing.
- **15 isolated MongoDB collections (`marketing_*`):**
  `marketing_offers`, `marketing_seo_audits`, `marketing_seo_recommendations`, `marketing_keywords`, `marketing_blog_posts`, `marketing_social_posts`, `marketing_content_calendar`, `marketing_integrations`, `marketing_automation_jobs`, `marketing_automation_logs`, `marketing_reports`, `marketing_competitors`, `marketing_pagespeed_runs`, `marketing_settings`, `marketing_audit_logs`.
- **Zero fabricated metrics:** Disconnected integrations render setup guides and `"Not Connected"` indicators rather than mock numbers.
- **40 secured REST endpoints (`/api/admin/marketing/*`):** Every handler (except the `CRON_SECRET`-authenticated cron webhook and HMAC-state-bound OAuth callback) runs `guardMarketingApi()` → `requireAdmin()`, same-origin CSRF checks, and IP rate limiting.
- **Zero-dependency charts & HTML parser:** Uses custom responsive SVG charts (`components/marketing/Charts.tsx`) and a pure-TypeScript HTML/XML SEO parser (`lib/marketing/html-parser.ts`).

---

## 17 Integrated Modules

| # | Module | Route |
| --- | --- | --- |
| 1 | Overview Dashboard | `/admin/marketing` |
| 2 | Daily Offers Management | `/admin/marketing/offers` |
| 3 | AI SEO Optimisation | `/admin/marketing/seo-optimization` |
| 4 | Website SEO Audit (read-only) | `/admin/marketing/seo-audit` |
| 5 | Keyword Research | `/admin/marketing/keywords` |
| 6 | AI Blog Generator | `/admin/marketing/blog` |
| 7 | Content Calendar | `/admin/marketing/calendar` |
| 8 | Social Media Content Studio | `/admin/marketing/social` |
| 9 | Google Search Console | `/admin/marketing/search-console` |
| 10 | Google Analytics 4 | `/admin/marketing/analytics` |
| 11 | PageSpeed Insights | `/admin/marketing/pagespeed` |
| 12 | Local SEO Management | `/admin/marketing/local-seo` |
| 13 | Schema Markup Generator | `/admin/marketing/schema` |
| 14 | Competitor Analysis | `/admin/marketing/competitors` |
| 15 | Marketing Reports | `/admin/marketing/reports` |
| 16 | Automation Settings | `/admin/marketing/automation` |
| 17 | Admin Settings | `/admin/marketing/settings` |

---

## Environment Variables

Optional additions documented in `.env.example`:

| Variable | Purpose |
| --- | --- |
| `MARKETING_TARGET_URL` | Read-only crawl target (default `https://konkanarabiahospitalitygroup.com`). |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 Web Client ID (Google Cloud project). |
| `GOOGLE_CLIENT_SECRET` | OAuth 2.0 Client Secret (never exposed to browser). |
| `GOOGLE_REDIRECT_URI` | Exact callback URL: `https://konkanarabiahospitalitygroup.com/api/admin/marketing/integrations/google/callback` (or `http://localhost:3000/...` locally). |
| `GOOGLE_GSC_SITE_URL` | Verified Search Console property string (e.g. `https://konkanarabiahospitalitygroup.com/` or `sc-domain:...`). UI saves override this default in MongoDB. |
| `GOOGLE_GA4_PROPERTY_ID` | Numeric GA4 Property ID (`571729844`) matching measurement ID `G-WSDKR6VBTE`. Configured in `/admin/marketing/analytics` (MongoDB override). |
| `GOOGLE_PAGESPEED_API_KEY` | Recommended to avoid anonymous Google PSI daily quota (`429`). |
| `CRON_SECRET` | Bearer secret (16+ chars) guarding `POST /api/admin/marketing/automation/cron`. |

---

## Google OAuth & `SameSite=Strict` Callback Architecture

The site keeps `admin_session` at `SameSite=Strict` in `lib/auth.ts`. Because browsers withhold `SameSite=Strict` cookies on cross-site redirects from `accounts.google.com`:

1. `GET /api/admin/marketing/integrations/google/connect` verifies `requireAdmin()`, generates a random OAuth `state`, and sets an **HMAC-SHA256-signed `SameSite=Lax` HttpOnly cookie** (`ka_mkt_google_oauth_state`) containing `{ state, sidHash, exp }` (10-minute TTL).
2. `GET /api/admin/marketing/integrations/google/callback` validates the HMAC signature, expiry, `state` match (`timingSafeEqual`), and confirms the referenced `sidHash` still exists and is unexpired in MongoDB `AdminSession`.
3. OAuth access/refresh tokens are encrypted at rest with **AES-256-GCM** (key derived from `ADMIN_TOKEN_SECRET`).
4. The callback clears the state cookie and returns a `200 OK` same-origin HTML bounce (`<meta http-equiv="refresh">` + `location.replace`) so the browser sends `admin_session` cleanly to `/admin/marketing/search-console?oauth_connected=1`.
5. If Search Console or GA4 is OAuth-connected but a sync fails (e.g. `403` property mismatch or missing numeric GA4 Property ID), both API routes return HTTP `200` with `{ connected: true, data: null, syncError }` so configuration controls and **Disconnect** remain visible.

---

## Current Production Status (2026-12-27)

- **Live Search Console & Sitemap:** `https://konkanarabiahospitalitygroup.com/` verified via HTML meta tag (`metadata.verification.google` in `app/layout.tsx`) and `/sitemap.xml` submitted (`Success`, 67 discovered pages).
- **Live Google OAuth:** Configured on GCP project `lucky-essence-412617` (`Google Search Console API`, `Google Analytics Data API`, and `PageSpeed Insights API` enabled) and connected with scopes `openid`, `email`, `webmasters.readonly`, `analytics.readonly`, `business.manage`.
- **Live GA4:** Property `Konkan Arabia Hospitality Group` (`571729844`, Measurement ID `G-WSDKR6VBTE`) connected and syncing in `/admin/marketing/analytics` (under `manthan.ank46@gmail.com` → `manthanank` account).
- **Live PageSpeed Insights:** `GOOGLE_PAGESPEED_API_KEY` (restricted strictly to PageSpeed Insights API, Application restrictions `None`) verified live with HTTP `201` (no `429` quota limit). Dec 27 mobile scores after `-46.66 MB` image + Hero LCP optimization: **`Performance 95 · Accessibility 89 · Best Practices 96 · SEO 100`** (`LCP 1.9 s`, `CLS 0`, `FCP 1.1 s`).
- **Production & dev `npm audit` / Dependabot:** `0` vulnerabilities across all dependencies (`resend ^6.51.2`, `sanitize-html ^2.19.0`, `vitest ^5.1.2`).
- **CSV exports:** All CSV generators (`lib/marketing/security.ts` `toCsv()` and client keyword export) prepend a UTF-8 BOM (`\uFEFF`) so Microsoft Excel preserves `–` and `₹` characters, plus formula-injection escaping (`=`, `+`, `-`, `@`).
- **Gemini AI fallback chain:** Reuses `lib/gemini-generate.ts` (`gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-4-hydrogen` or `GEMINI_MODELS` override).

### Automation Cron & Schedule Cadence
- **Workflow:** `.github/workflows/marketing-cron.yml` triggers daily at **`03:00 UTC` (`08:30 AM IST`)** on default branch **`master`** (with manual `workflow_dispatch` + optional `force` checkbox).
- **Endpoint:** `POST /api/admin/marketing/automation/cron` protected by `Authorization: Bearer <CRON_SECRET>` (`timingSafeEqual`, minimum 16 chars). Pass `?force=1` to run all enabled jobs regardless of schedule.
- **Cadence evaluation (`isCronJobDue()` in `lib/marketing/automation.ts`):** Parses 5-field cron `dom`, `month`, and `dow` fields in UTC (supports `*`, `*/n`, ranges, lists, and `7 = Sunday`) and skips duplicate runs on the same UTC calendar date so weekly/monthly jobs only execute when due. Returns `{ executed, skipped, force, results, skippedJobs }`.
- **Required secrets:** `CRON_SECRET` must match across both Netlify Environment Variables and GitHub Actions Repository Secrets (verified live in run `52075681764`).

### Migrating to a Different Google Account Later (No Code Changes)
1. **Search Console:** Add the new Google email as **Owner** in Settings → Users and permissions (keep the verification meta tag until independently verified).
2. **GA4:** Grant **Administrator** (or **Viewer**) access in Admin → Property access management.
3. **Google Cloud:** Either add the new email under **Audience → Test users** on `lucky-essence-412617`, or create a new project/OAuth client under the new account and update `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (and optional `GOOGLE_PAGESPEED_API_KEY`) in Netlify, then redeploy.
4. **Reconnect:** Click **Disconnect** → **Connect Google OAuth** inside `/admin/marketing/search-console` with the new account.

---

## Security Checklist

- [x] Every `/api/admin/marketing/**` handler verifies `requireAdmin()` (or HMAC-signed `sidHash` checked against active MongoDB `AdminSession` on OAuth callback; Bearer `CRON_SECRET` on cron webhook).
- [x] Same-origin CSRF check on mutating requests.
- [x] IP-based rate limiting on AI, crawl, PageSpeed, OAuth, and CRUD routes.
- [x] SSRF URL guard blocking localhost, loopback, metadata IPs, private CIDRs, credentials, and non-HTTP schemes; domain allowlist enforced on crawler.
- [x] AES-256-GCM encryption for stored Google OAuth access/refresh tokens.
- [x] CSV formula-injection neutralization + UTF-8 BOM (`\uFEFF`).
- [x] XSS-safe JSON-LD serialization (`<` escaped to `\u003c`).
- [x] Zero server secrets exposed in client code.
- [x] Immutable marketing audit log (`marketing_audit_logs`).
- [x] Zero modifications to `app/actions/*` (keeps `tests/admin-auth.test.ts` fail-closed allowlist green).

---

## Verification

```bash
npm run typecheck   # 0 errors
npm test            # 12 test files, 118 tests (includes tests/marketing.test.ts)
npm run lint        # ESLint 9
```
