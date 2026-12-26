# AI SEO & Digital Marketing Platform (`/admin/marketing`)

An integrated, **draft-only** AI-powered SEO and digital marketing suite built directly inside `tours-travel-website` without altering any public website pages, SEO metadata, `sitemap.xml`, `robots.txt`, booking APIs, or `package.json` dependencies.

## Safety & Isolation Model

- **Zero public-site changes:** Public routes (`/`, `/destinations`, `/hospitality`, `/pednecar`, `/robots.txt`, `/sitemap.xml`, etc.) remain untouched.
- **Separate MongoDB collections (`marketing_*`):**
  - `marketing_offers`, `marketing_seo_audits`, `marketing_seo_recommendations`, `marketing_keywords`, `marketing_blog_posts`, `marketing_social_posts`, `marketing_content_calendar`, `marketing_integrations`, `marketing_automation_jobs`, `marketing_automation_logs`, `marketing_reports`, `marketing_competitors`, `marketing_pagespeed_runs`, `marketing_settings`, `marketing_audit_logs`.
- **Reuses existing Admin authentication:** All pages under `/admin/marketing/*` are guarded by `proxy.ts` AND every `/api/admin/marketing/*` route calls `guardMarketingApi()` → `requireAdmin()` (HMAC + revocable MongoDB `AdminSession`), CSRF origin checks, and IP rate limiting.
- **Draft-only workflow:** AI outputs (offers, SEO recommendations, blogs, social captions, review replies, automation jobs) are stored as drafts until manually approved and exported (JSON / CSV / Markdown / Copy-to-Clipboard). Nothing auto-publishes to the live public site.
- **Zero fabricated analytics:** If Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`) or `GEMINI_API_KEY` is missing, the UI clearly shows setup guides and "Not Connected" status instead of mock numbers.

## 17 Integrated Modules

| Module | Route |
| --- | --- |
| 1. Overview Dashboard | `/admin/marketing` |
| 2. Daily Offers Management | `/admin/marketing/offers` |
| 3. AI SEO Optimisation | `/admin/marketing/seo-optimization` |
| 4. Website SEO Audit | `/admin/marketing/seo-audit` |
| 5. Keyword Research | `/admin/marketing/keywords` |
| 6. AI Blog Generator | `/admin/marketing/blog` |
| 7. Content Calendar | `/admin/marketing/calendar` |
| 8. Social Media Content Studio | `/admin/marketing/social` |
| 9. Google Search Console | `/admin/marketing/search-console` |
| 10. Google Analytics 4 | `/admin/marketing/analytics` |
| 11. PageSpeed Insights | `/admin/marketing/pagespeed` |
| 12. Local SEO Management | `/admin/marketing/local-seo` |
| 13. Schema Markup Generator | `/admin/marketing/schema` |
| 14. Competitor Analysis | `/admin/marketing/competitors` |
| 15. Marketing Reports | `/admin/marketing/reports` |
| 16. Automation Settings | `/admin/marketing/automation` |
| 17. Admin Settings | `/admin/marketing/settings` |

## Environment Variables (Optional Additions)

Add only what you need in `.env` (templates are appended in `.env.example`):

- `MARKETING_TARGET_URL` — Defaults to `https://konkanarabiahospitalitygroup.com` (read-only crawl target).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` — Google OAuth 2.0 client (callback: `<origin>/api/admin/marketing/integrations/google/callback`). Tokens are encrypted at rest with AES-256-GCM derived from `ADMIN_TOKEN_SECRET`.
- `GOOGLE_GSC_SITE_URL` — e.g. `sc-domain:konkanarabiahospitalitygroup.com`
- `GOOGLE_GA4_PROPERTY_ID` — Numeric GA4 property ID.
- `GOOGLE_PAGESPEED_API_KEY` — Recommended for higher Lighthouse API quota.
- `CRON_SECRET` — Bearer secret (16+ chars) to invoke `POST /api/admin/marketing/automation/cron` from an external scheduler (GitHub Actions / Netlify Scheduled Functions).

## Google API Setup Guide

1. Go to Google Cloud Console → create/select project.
2. Enable **Google Search Console API**, **Google Analytics Data API**, **PageSpeed Insights API**, and (if eligible) **Google Business Profile APIs**.
3. Configure OAuth consent screen & create an **OAuth 2.0 Web Client ID** with redirect URI:
   - Local: `http://localhost:3000/api/admin/marketing/integrations/google/callback`
   - Prod: `https://<your-domain>/api/admin/marketing/integrations/google/callback`
4. Populate env vars, sign into `/admin/marketing/search-console`, and click **Connect Google OAuth**.

## Security Checklist

- [x] Every `/api/admin/marketing/**` handler verifies `requireAdmin()` + DB session revocation.
- [x] Same-origin CSRF check on mutating requests.
- [x] IP-based rate limiting on AI, crawl, PageSpeed, and CRUD routes.
- [x] SSRF URL guard blocking localhost, loopback, metadata IPs, private CIDRs, credentials, and non-HTTP schemes; domain allowlist enforced on crawler.
- [x] AES-256-GCM encryption for stored Google OAuth access/refresh tokens.
- [x] CSV formula injection neutralization (`=`, `+`, `-`, `@`).
- [x] XSS-safe JSON-LD serialization (`<` escaped to `\u003c`).
- [x] Zero server secrets (`GEMINI_API_KEY`, `MONGO_URI`, `GOOGLE_CLIENT_SECRET`, `ADMIN_TOKEN_SECRET`) exposed in client code.
- [x] Immutable marketing audit log (`marketing_audit_logs`).
- [x] Zero modifications to `app/actions/*` (keeps `tests/admin-auth.test.ts` allowlist green).

## Verification Commands

```bash
npm run typecheck
npm test
npm run lint
```
