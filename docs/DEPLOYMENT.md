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
| `GOOGLE_GA4_PROPERTY_ID` | Optional | Numeric GA4 Property ID for `G-K09V6901MT` (overridable in UI). |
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

## 5. Continuous Integration (CI)

The repository uses GitHub Actions (`.github/workflows/ci.yml`) to automatically test every commit on `master` and every pull request:
1. `npx tsc --noEmit` — Type validation.
2. `npm run lint` — Code quality checks.
3. `npm test` — 12 files, 117 Vitest tests.
4. `npm run build` — Prerendering with isolated placeholder secrets.
5. `npm audit --omit=dev --audit-level=high` — Dependency vulnerability scan.

> **Known CI Advisory Note (Dec 2026):** `Type check, lint, test, build` passes on `master`, while `npm audit` flags newly published upstream advisories in `domutils <=4.0.2` (High, via `resend@4.x` / `sanitize-html`), `sanitize-html <2.18.2` (Moderate), and `postcss-selector-parser <=6.1.5` (Moderate). Resolving `domutils` cleanly requires checking `resend@6.x` compatibility or targeted overrides.

---

## 6. Post-Deployment Checklist

- [ ] Confirm the custom domain resolves to `https://konkanarabiahospitalitygroup.com` with active SSL.
- [ ] Test the `/admin/login` flow using `ADMIN_PASSWORD`.
- [ ] Open `/admin/marketing` and verify Integration Readiness (`MongoDB`, `Gemini AI`, `Google OAuth Credentials`, `Cron Secret`).
- [ ] Verify `/admin/marketing/search-console` loads connected property `https://konkanarabiahospitalitygroup.com/` without `403`.
- [ ] Configure numeric `GOOGLE_GA4_PROPERTY_ID` (for `G-K09V6901MT`) in `/admin/marketing/analytics` or Netlify.
- [ ] Submit a test booking on `/pednecar` and `/enquiry` to verify Resend email delivery.
- [ ] Verify Google Analytics 4 tags fire and Content Security Policy allows required scripts.
- [ ] Confirm XML sitemap resolves at `/sitemap.xml` and `google-site-verification` meta tag is present in `<head>`.
