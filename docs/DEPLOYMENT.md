# Deployment Guide

This guide covers building, configuring, and deploying `tours-travel-website` to production.

---

## 1. Hosting Platforms

The platform is designed for **Netlify** using the official `@netlify/plugin-nextjs` runtime, but can also run on any Node.js container or serverless provider supporting Next.js 16 App Router.

---

## 2. Environment Variables

Configure the following environment variables in your hosting provider's dashboard:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGO_URI` | **Yes (Prod)** | MongoDB connection URI (e.g. MongoDB Atlas cluster). *Optional for CI builds.* |
| `ADMIN_PASSWORD` | **Yes** | Strong secret string used for `/admin` login. |
| `ADMIN_TOKEN_SECRET` | **Yes** | 32+ character random string for HMAC-SHA256 session signing. |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for Aura AI assistant, spam detection & `/admin/marketing`. |
| `GEMINI_MODELS` | Optional | Comma-separated Gemini fallback chain override (default: `gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-4-hydrogen`). |
| `MARKETING_TARGET_URL` | Optional | Read-only SEO audit target (default: `https://konkanarabiahospitalitygroup.com`). |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID for Search Console & GA4 in `/admin/marketing`. |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth 2.0 Client Secret (server-only; tokens encrypted at rest via `ADMIN_TOKEN_SECRET`). |
| `GOOGLE_REDIRECT_URI` | Optional | Exact OAuth callback URL (`https://konkanarabiahospitalitygroup.com/api/admin/marketing/integrations/google/callback`). |
| `GOOGLE_GSC_SITE_URL` | Optional | Default verified Search Console property URL (overridable in UI). |
| `GOOGLE_GA4_PROPERTY_ID` | Optional | Numeric GA4 Property ID for `G-WSDKR6VBTE` (currently `571729844`, overridable in UI). |
| `GOOGLE_PAGESPEED_API_KEY` | Optional | Dedicated PageSpeed Insights API key to avoid anonymous daily quota (`429`). |
| `CRON_SECRET` | Optional | Bearer secret (16+ chars) guarding `POST /api/admin/marketing/automation/cron`. |
| `PORTAL_TOKEN_SECRET` | **Yes (Portals)** | 32+ char HMAC secret for Customer, Employee & Partner portals. |
| `RESEND_API_KEY` | Optional | Resend API key for transactional emails and enquiry notifications. |
| `EMAIL_FROM` | Optional | Sender address (must be on a verified domain in Resend). |
| `EMAIL_TO` | Optional | Primary recipient email for booking leads and enquiries. |
| `CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary cloud identifier for destination photo uploads. |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API access key. |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret. |
| `NEXT_PUBLIC_LOGO_DEV_TOKEN` | Optional | Logo.dev token for partner brand emblems. |

> [!TIP]
> Generate a cryptographically secure `ADMIN_TOKEN_SECRET` using Node.js:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
> ```

---

## 3. Netlify Deployment

1. **Connect Repository:** Link the GitHub repository (`https://github.com/konkanarabia/website.git`) in Netlify.
2. **Build Settings:**
   - **Base directory:** Leave empty (root)
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
3. **Netlify Plugin:**
   - The project includes `@netlify/plugin-nextjs` in `package.json`, which automatically configures edge functions, SSR rendering, and Server Actions.
4. **Environment Variables:**
   - Paste the production variables from the table above into Netlify's *Site configuration > Environment variables*.

---

## 4. Local Build & Pre-Flight Verification

Before pushing to production, verify all stages locally:

```bash
# 1. Strict TypeScript typecheck
npm run typecheck

# 2. Linting
npm run lint

# 3. Unit & integration tests
npm test

# 4. Production build compilation
npm run build
```

---

## 5. Continuous Integration (CI) & Scheduled Automation

The repository's default branch on GitHub is **`master`** and runs two GitHub Actions workflows:

### A. CI Pipeline (`.github/workflows/ci.yml`)
Runs on every push to `master` and every pull request:
1. `npx tsc --noEmit` — Type validation.
2. `npm run lint` — Code quality checks.
3. `npm test` — 12 files, 118 Vitest tests.
4. `npm run build` — Prerendering with isolated placeholder secrets.
5. `npm audit --omit=dev --audit-level=high` — Production dependency scan (`0` vulnerabilities; `resend ^6.51.2` + `sanitize-html ^2.19.0`).

> **Note:** GitHub Dependabot currently reports 5 alerts in **dev-only** tooling (`vitest@^3.2.7` / `tinypool`). `vitest@5.1.2` requires Node `^22.12.0 || ^24.0.0 || >=26.0.0`, while `package.json` declares `"engines": { "node": ">=20" }`.

### B. Daily Marketing Cron (`.github/workflows/marketing-cron.yml`)
- Runs daily at **`03:00 UTC` (`08:30 AM IST`)** and supports manual **`workflow_dispatch`** (with an optional `force` checkbox).
- Sends `POST https://konkanarabiahospitalitygroup.com/api/admin/marketing/automation/cron` with `Authorization: Bearer ${{ secrets.CRON_SECRET }}`.
- Add `CRON_SECRET` under **GitHub → Settings → Secrets and variables → Actions** matching the value in Netlify.
- The endpoint enforces per-job UTC cadence (`dom`, `month`, `dow`) and same-day UTC deduplication unless `?force=1` is passed.

---

## 6. Post-Deployment Checklist

- [x] Confirm the custom domain resolves to `https://konkanarabiahospitalitygroup.com` with active SSL.
- [ ] Test the `/admin/login` flow using `ADMIN_PASSWORD`.
- [x] Open `/admin/marketing` and verify Integration Readiness (**5/5 `Ready`**: MongoDB, Gemini AI, Google OAuth, Search Console / GA4 Connected, PageSpeed API Key).
- [x] Verify `/admin/marketing/search-console` loads connected property `https://konkanarabiahospitalitygroup.com/` without `403`.
- [x] Configure numeric `GOOGLE_GA4_PROPERTY_ID` (`571729844` for `G-WSDKR6VBTE`) in `/admin/marketing/analytics` (optionally also set `GOOGLE_GA4_PROPERTY_ID` in Netlify as fallback).
- [x] Configure `GOOGLE_PAGESPEED_API_KEY` (restricted to PageSpeed Insights API) in Netlify and verify live audit (`201`).
- [x] Configure `CRON_SECRET` in both Netlify and GitHub Actions Secrets and confirm `Marketing Automation Cron` workflow succeeds on `master`.
- [ ] Submit a test booking on `/pednecar` and `/enquiry` to verify Resend 6 email delivery.
- [x] Verify Google Analytics 4 tag (`G-WSDKR6VBTE`) is served live on `/` and Content Security Policy allows required scripts.
- [x] Confirm XML sitemap resolves at `/sitemap.xml`, is submitted in Google Search Console (`Success`, 67 pages), and `google-site-verification` meta tag is present in `<head>`.
