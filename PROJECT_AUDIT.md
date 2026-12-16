# Project Audit & Architecture Enhancement Plan

**Project:** KonkanArabia Hospitality Group Web Platform (`https://konkanarabiahospitalitygroup.com/`)
**Repository:** `c:\Users\manth\tours-travel-website` (`https://github.com/konkanarabia/website.git`, latest baseline commit `2396271`)
**Audit Date:** 2026-12-11
**Audit Phase:** Phase 1 — Project Audit & Architecture Analysis (Pre-Implementation Baseline)

---

## 1. Executive Summary

The existing KonkanArabia Hospitality Group application is built on a clean, modern Next.js 16 (App Router) + React 19 + TypeScript + MongoDB (Mongoose) + Tailwind CSS + Framer Motion stack. It already includes:
- Public catalog views and detail pages for **Destinations** (`/destinations`), **Hospitality** (`/hospitality`), **Restaurants** (`/restaurants`), **Vehicles** (`/vehicles` and `/pednecar`), **Events** (`/events`), and **Visas** (`/visas`), plus dedicated landing pages for **About** (`/about`), **Partners** (`/partners`), **Europe Joint Venture** (`/europe-joint-venture`), **Franchise** (`/franchise`), **Contact** (`/contact`), and category **Enquiry** flows (`/enquiry/*`).
- A custom multi-locale translation & multi-currency UI layer (`<I18nProvider>`, `<TranslatedText>`, `<Price>`, `<FormattedDate>`).
- Server-side Zod validation (`lib/validations.ts`), two-stage anti-spam filtering (`lib/antispam.ts` + Gemini fallback `lib/ai-spam-agent.ts`), rich-text HTML sanitization (`lib/sanitize.ts`), HMAC + MongoDB-revocable admin sessions (`lib/auth.ts`, `lib/session-token.ts`), transactional emails via Resend (`lib/email.ts`), and Gemini-powered travel advice/weather packing helpers (`app/actions/gemini.ts`).

However, to evolve the site into the complete enterprise hospitality & travel platform requested, several foundational systems are absent or incomplete:
- **Multi-Role Authentication & RBAC:** Only a single shared `ADMIN_PASSWORD` exists; there is no `User` model, Customer Portal, Employee Portal, or Partner/Vendor Portal.
- **Public Corporate, Legal, Careers, Team & Resource Pages:** Dedicated pages for Story, Mission/Vision, Leadership, Team, Board, Careers/Job Portal, News, Press, Gallery, Testimonials, FAQs, Contact Directory, Certifications, Custom 404, and all 9 Legal/Policy pages are missing.
- **Deep Business Division Pages & Self-Service Tools:** Sub-routes and interactive tools across Holidays, PedneCar (fare calculator, transfer types, fleet/driver signups), Hospitality (rooms, availability, property management onboarding, water sports), Restaurants (dedicated menu, table booking, ordering, gallery), Franchise (process, eligibility, FAQ, locations, tracking, portal), and Corporate/International Business are only partially represented or combined into single long pages.
- **Navigation Alignment:** Header navigation and CTA buttons do not yet match the 9-section corporate IA (`Home`, `About Us`, `Holidays`, `PedneCar`, `Hospitality`, `Franchise`, `Corporate`, `Resources`, `Contact Us` + 5 action buttons).
- **Layout Isolation & Minor Defects:** Root layout wraps `/admin` in the public `<Header />`, `<Footer />`, and `<TravelChat />`; prerendering `/events` crashes during webpack builds when `MONGO_URI` is set in an offline environment; several API `[id]` routes lack `parseItemId()` normalization; and minor copy/SEO/metadata inconsistencies exist.

This document records the complete baseline audit and establishes the phased roadmap (Phases 2–9) without duplicating existing functionality or inventing unverified company data.

---

## 2. Project Structure & Technology Stack

### 2.1 Core Stack (`package.json`)
| Layer | Technology / Package | Notes |
| --- | --- | --- |
| Framework | Next.js `^16.4.4` (`16.5.0` installed), App Router | React `^19.2.3`, TypeScript |
| Styling & UI | Tailwind CSS `^3.4.17`, Radix UI (`components/ui/*`), Lucide icons | Custom semantic design tokens in `app/globals.css` & `tailwind.config.js` |
| Motion | `framer-motion` + `lib/motion.ts` | Standardized curves (`ease=[0.22,1,0.36,1]`, `spring`, `softSpring`), reduced-motion rules |
| Database | MongoDB via Mongoose `^9.4.1` (`lib/mongodb.ts`) | Schema models in `lib/models/*` |
| Validation & Security | `zod ^4.6.7` (`lib/validations.ts`), `sanitize-html` (`lib/sanitize.ts`) | Edge `proxy.ts` rate limiting + DB-backed `AdminSession` & `LoginAttempt` |
| Rich Text Editor | `@tiptap/react` (`components/TiptapEditor.tsx`) | Used across Admin CRUD editors |
| AI Integration | `@google/genai` (`lib/gemini-generate.ts`, `app/actions/gemini.ts`) | TravelChat assistant, Weather/Packing widget, AI spam agent (`lib/ai-spam-agent.ts`) |
| Email | `resend` (`lib/email.ts`, `lib/email-templates.ts`) | Customer confirmations & admin notifications |
| Media & Storage | Cloudinary (env vars configured; UI image previews currently use `<img>` / static `public/` assets) | Local assets organized under `public/*` |
| Documents | `pdfkit` (`scripts/generate-company-profile.js`) | Generates `KonkanArabia_Company_Profile.pdf` |
| Deployment | `@netlify/plugin-nextjs` | CI via `.github/workflows/ci.yml` |
| Testing & Linting | Vitest `^3.2.7`, ESLint, `tsc --noEmit` | 8 test suites in `tests/` |

### 2.2 Environment Variables Inventory (Keys Only)
Verified against `.env.example` and `.env` presence check (values never inspected):
- `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO`
- `NEXT_PUBLIC_LOGO_DEV_TOKEN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `GEMINI_API_KEY`
- `MONGO_URI`
- `ADMIN_PASSWORD`, `ADMIN_TOKEN_SECRET`

### 2.3 Baseline Verification Snapshot (Pre-Edit)
- `npm test` (`vitest run`): **PASS** — 8 test files, 90 tests passing (`spam-agent.test.ts`: 17, `validations.test.ts`: 22, `pagination.test.ts`: 3, `hospitality-schema.test.ts`: 2, `sanitize.test.ts`: 23, `contact-route.test.ts`: 4, `sitemap.test.ts`: 3, `admin-auth.test.ts`: 16).
- `npm run typecheck` (`tsc --noEmit`): **PASS** — 0 errors.
- `npm run lint` (`eslint .`): **PASS** — 0 errors, 15 warnings (`@next/next/no-img-element` in admin edit/create pages, `app/admin/page.tsx`, and `app/components/partners.tsx`).
- `npm run build` (Turbopack default): **FAIL (Windows Sandbox Environment)** — `TurbopackInternalError: failed to create junction point ... Access is denied. (os error 5)`.
- `npx next build --webpack`: Compiles cleanly (`Compiled successfully in 25.0s`, `Finished TypeScript in 5.8s`), then **FAILS at static prerendering (`8/35`)** on `/events` with `Error: querySrv ECONNREFUSED _mongodb._tcp.cluster0.re3ha3x.mongodb.net` because `.env` has `MONGO_URI` defined and prerendering invokes live DB queries without network egress or `try/catch` / `force-dynamic` handling. (CI passes by running without `MONGO_URI` set.)

---

## 3. Routing, Layout, Navigation & Component Architecture

### 3.1 Existing Routes Inventory
**Public Routes:**
- `/` (`app/page.tsx`) — Hero, Services carousel/grid, Upcoming Project showcase (`Resort SuvarnKonkan Palace 2027`), Featured Destinations, Vehicle Rental showcase, Certificate showcase, Specialized Services, Testimonials, Partners, Local SEO section.
- `/about` (`app/about/page.tsx`) — Company overview, heritage story highlights, mission/vision summary, certifications link/showcase.
- `/partners` (`app/partners/page.tsx`) — Airline, rail, hospitality, and alliance partners grid.
- `/europe-joint-venture` (`app/europe-joint-venture/page.tsx`) — India–Europe–Africa–UAE alliance & Eva Perez partnership overview.
- `/pednecar` (`app/pednecar/page.tsx`) — PedneCar fleet overview, service offerings, vehicle showcase, map/office section.
- `/franchise` (`app/franchise/page.tsx`) — KonkanArabia & culinary franchise showcase (`Suvarna's Konkan Swad`, `Mumbai to Malabar Food Express`), investment highlights, and inline franchise enquiry form.
- `/destinations` & `/destinations/[id]` (`app/destinations/page.tsx`, `app/destinations/[id]/page.tsx`) — Paginated catalog (Domestic/International tabs) and detail pages with `<PriceDisplay>`, `<AvailabilityCalendar>`, `<WeatherPacking>`, and `<ReviewSection>`.
- `/hospitality` & `/hospitality/[id]` — Resorts/properties catalog and detail pages.
- `/restaurants` & `/restaurants/[id]` — Culinary venues catalog and detail pages.
- `/vehicles` & `/vehicles/[id]` — Fleet listings and detail pages.
- `/events` & `/events/[id]` — Event management packages and detail pages.
- `/visas` & `/visas/[id]` — Visa assistance services and detail pages.
- `/enquiry` & sub-routes (`/enquiry/event-management`, `/enquiry/hospitality`, `/enquiry/vehicle-rental`, `/enquiry/visa-services`) — Dedicated division enquiry forms.
- `/contact` (`app/contact/page.tsx`) — Contact form & corporate office locations.
- `/thank-you` (`app/thank-you/page.tsx`) — Post-enquiry confirmation page.
- `/robots.ts`, `/sitemap.ts` — SEO crawlers & dynamic sitemap.

**Admin Routes (`/admin/*`):**
- `/admin/login` — Password login screen.
- `/admin` (`app/admin/page.tsx`) — Tabbed dashboard for Enquiries (with spam triage + CSV export), Reviews, Analytics, Destinations, Hospitality, Vehicles, Visas, Events, Restaurants.
- `/admin/{destinations,hospitality,events,restaurants,vehicles,visas}/{new,[id]}` — Create and edit pages using `<TiptapEditor>`.
- `/admin/translations` — Cached `<Translation>` inspection/management.

**API Routes (`app/api/*`):**
- `POST /api/contact` — Contact submissions -> `Enquiry` + Resend email.
- `POST /api/enquiry` — General/division enquiries -> `Enquiry` + Resend email.
- `POST /api/franchise-enquiry` — Franchise enquiries -> `Enquiry` + Resend email.
- `POST /api/track` — Page analytics -> `Visit`.
- `GET /api/{destinations,hospitality,vehicles,events,restaurants,visas}/[id]` — Individual JSON item endpoints.

**Redirects configured in `next.config.mjs`:**
- `/franchise.html` → `/franchise` (`301`)
- `/hotels` → `/hospitality` (`301`)

### 3.2 Reusable UI, Shared & Hook Modules
- **Layout & Navigation (`app/layout.tsx`):** `<I18nProvider>`, `<ScrollToTop />`, `<ExchangeRatesInitializer />`, `<AnalyticsTracker />`, `<Header />`, `<Footer />`, `<TravelChat />`, `<Toaster />`.
- **Reusable Catalog & Section Components (`app/components/`):** `detail-client.tsx`, `destination-list.tsx`, `item-list.tsx`, `featured-destinations.tsx`, `specialized-services.tsx`, `certificate-showcase.tsx`, `testimonials.tsx`, `partners.tsx`, `upcoming-project.tsx`, `vehicle-rental-section.tsx`, `local-seo-section.tsx`, and 5 typed enquiry forms (`enquiry-form.tsx`, `event-enquiry-form.tsx`, `hospitality-enquiry-form.tsx`, `vehicle-enquiry-form.tsx`, `visa-enquiry-form.tsx`).
- **Interactive Domain Widgets (`components/`):** `AvailabilityCalendar.tsx`, `PriceDisplay.tsx`, `ReviewSection.tsx`, `WeatherPacking.tsx`, `TranslatedText.tsx`, `locale-switcher.tsx`, `TiptapEditor.tsx`, `TravelChat.tsx`, `BrandName.tsx`, `AnalyticsTracker.tsx`, `ui/*` (Radix primitives + `phone-input.tsx`, `price.tsx`, `date.tsx`).
- **Hooks:** `use-currency.tsx`, `use-date.tsx`, `use-translated-string.tsx`.

### 3.3 Header, Footer & Navigation Review
- **`app/components/header.tsx`:** Currently displays `Home`, `About`, `Our Services` (dropdown), `PedneCar`, `Our Partners`, `Europe Joint Venture`, `Franchise Offer`, `Contact`, and `Enquire Now`. This diverges from the target 9-group IA and lacks the 5 required global CTAs (`Book Now`, `Get a Quote`, `Become a Partner`, `Franchise Enquiry`, `Careers`). Clicking top-level dropdown label/route can point to an unimplemented `/services` target if navigated directly.
- **`app/components/footer.tsx`:** Contains brand summary, quick links, office addresses, and social icons; lacks dedicated links to Legal & Policy pages, Careers, Team, Customer/Employee/Partner Portals, FAQs, Certifications, and Contact Directory.

### 3.4 Database Models, Auth & Security Review
**Existing Mongoose Models (`lib/models/`):**
`Destination`, `Hospitality`, `Restaurant`, `Vehicle`, `Event`, `Visa`, `Enquiry`, `Review`, `Visit`, `Translation`, `AdminSession`, `LoginAttempt`.

**Existing Auth & Server Action Guardrails:**
- `lib/auth.ts` & `lib/session-token.ts`: `admin_session` HTTP-only cookie verified with HMAC-SHA256 (`ADMIN_TOKEN_SECRET`) and backed by revocable `AdminSession` (`sidHash`) collection.
- `proxy.ts`: Edge middleware protecting `/admin/:path*` (excluding `/admin/login`) and rate limiting `POST /admin/login` (20 / 15m) plus form POST endpoints `/api/contact`, `/api/enquiry`, `/api/franchise-enquiry` (10 / 15m).
- `tests/admin-auth.test.ts`: Enforces a **strict fail-closed allowlist (`PUBLIC_ACTIONS`)** on every export from `app/actions/*`. Any new server action must either call `requireAdmin()` (or its portal-specific RBAC equivalent when extended cleanly) or be explicitly registered in `PUBLIC_ACTIONS`.
- **Missing Auth/RBAC:** No `User` model, no password hashing (`scrypt`/Argon2), no Customer/Employee/Partner accounts, no role-based permissions (`customer`, `employee`, `manager`, `hr`, `partner`, `admin`), no password reset flow, and no immutable `AuditLog` collection for sensitive mutations.

### 3.5 SEO & Structured Data Review
- Root `app/layout.tsx` sets `title.template: "%s | KonkanArabia"` + OpenGraph metadata.
- `lib/structured-data.ts` & `lib/json-ld.ts`: Generate `Organization`, `LocalBusiness`, `BreadcrumbList`, and item schemas safely (XSS-escaped `<` → `\u003c`).
- `app/sitemap.ts`: Dynamically indexes static pages in `app/` and live database items when `isMongoConfigured()`. Verified by `tests/sitemap.test.ts`.
- `app/robots.ts`: Disallows `/api/`, `/admin/`, `/thank-you` (will also disallow portal private routes and `/thank-you` as portals expand).
- **SEO Issues Identified:**
  1. Several pages hardcode `| KonkanArabia` inside `metadata.title`, resulting in `"Title | KonkanArabia | KonkanArabia"` when combined with the layout template.
  2. `lib/structured-data.ts` social URLs (`konkanarabia`) do not match header/footer handles (`konkanarabiahospitalitygroup`, `konkanarabiaholidays`).
  3. No `app/not-found.tsx` custom 404 page.
  4. `public/site.webmanifest` has empty `name` and `short_name`.
  5. Missing `JobPosting` structured data (needed once active job listings exist in Careers).

---

## 4. Verified Corporate Facts vs. Unverified Content & Placeholder Policy

Per strict non-fabrication rules, **only verified facts observed in `scripts/generate-company-profile.js`, `public/certificates/*`, and existing codebase pages may be presented as official company facts.** Any missing executive names, employee bios, client testimonials beyond verified DB entries, salary/compensation details, financial projections, or legal terms must use explicitly marked editable placeholders (`[EDITABLE PLACEHOLDER]` / `[COMPANY LEGAL REVIEW REQUIRED]`).

### 4.1 Verified Corporate Facts Found in Repository
- **Company Name in Official Profile Script:** `KonkanArabia Hospitality & Holiday Management Private Limited` *(Note: `README.md` references `KonkanArabia Hospitality And Holiday Management (OPC) Private Limited`; **Blocker/Confirmation Needed:** confirm exact current MCA entity suffix before legal pages go to production).*
- **Statutory & Registration Identifiers (`scripts/generate-company-profile.js` & `public/certificates/*`):**
  - CIN: `U55101PN2023PTC225460`
  - PAN: `AAKCK6182G` | TAN: `KLPK03907B` | GSTIN: `27AAKCK6182G1Z7`
  - MSME / Udyam Registration: `UDYAM-MH-31-0026392` (`public/certificates/udyam-registration.pdf`)
  - Department of Tourism Maharashtra: `Reg 21005` (`public/certificates/maharashtra-tourism-registration.webp`, `mtdc-registration.pdf`)
  - Goa Tourism Registration: `TRAN011678` (`public/certificates/goa-tourism-registration.webp`)
  - Ministry of Tourism NIDHI Pledge: `EGA000031` (`public/certificates/nidhi-pledge.webp`)
  - GeM Portal: Active Seller
  - Certificate of Incorporation asset: `public/certificates/certificate-of-incorporation.webp`
  - Banking Details (B2B/Corporate reference where appropriate): SBI Current Account `42435556824`, IFSC `SBIN0000420`
- **Verified Office Locations:**
  - **Registered Office (Malvan):** `1272-B, Hotel Malvan Kinara... 416606`
  - **Corporate HQ (Vashi, Navi Mumbai):** `S-144... 400703`
  - **Goa Fleet Desk (Mapusa):** `Flat 203 Magic Marvel... 403507`
  - **International / UAE Desk:** `KonkanArabia Tourism LLC, 507 Binshama 2, Al Barsha 1, Dubai (+971 55 733 7618)`
- **Verified Alliances, Properties & Culinary Brands:**
  - **European Joint Venture:** Eva Perez (Madrid / Warsaw hubs; assets `public/partners/eva-perez-portrait.webp` and `public/partners/hub-{africa,france,italy,poland,spain,switzerland}.webp`).
  - **Hospitality Properties:** Siddhivinayak (Devbag), Paradise De Goa / Prem Niwas, La Casa Royale (`public/hospitality/la-casa-royale/*`), Upcoming `Resort SuvarnKonkan Palace` (`2027`, `public/resort_suvarnkonkan_palace.jpg`).
  - **Culinary Brands & Franchise:** `Suvarna's Konkan Swad` and `Mumbai to Malabar Food Express` (`public/services/franchise/*`).
  - **Fleet Brand:** `PedneCar` (`app/pednecar/page.tsx`, `public/vehicles/*`).

### 4.2 Content Requiring Company Input (No Fabrication Permitted)
- Founder(s), Board of Directors, Department Heads, and Staff Member names, photos, qualifications, and LinkedIn URLs (aside from verified JV partner Eva Perez).
- Historical founding narrative milestones beyond statutory registration dates/assets already in `about/page.tsx` and `scripts/generate-company-profile.js`.
- Open job vacancies, salary bands, and intern stipends (must default to clean editable placeholders / database-managed admin records rather than invented figures).
- Franchise royalty/capex figures not already explicitly published in `app/components/franchise-content.tsx`.
- Legal copy across Privacy Policy, Terms & Conditions, Cancellation/Refund, Cookie Policy, Disclaimer, Booking Terms, Franchise Terms, and Data Protection (must include prominent `[COMPANY LEGAL REVIEW REQUIRED]` notice).

---

## 5. Identified Bugs, Technical Debt & Incomplete Areas

1. **Admin Layout Pollution (`app/layout.tsx`):** `RootLayout` unconditionally renders public `<Header />`, `<Footer />`, and `<TravelChat />`, causing admin and upcoming portal routes (`/admin/*`, `/portal/*`) to inherit consumer site navigation and the travel chatbot. Fix: extract layout shell or conditionally render consumer chrome on public routes only (and wrap `/admin`, `/portal/*`, `/employee/*`, `/partner/*` cleanly).
2. **Offline / Build-Time Prerender Failure (`/events`, `/testimonials`, `specialized-services`):**
   - `npx next build --webpack` crashes on `/events` when `MONGO_URI` is set in an environment without MongoDB network reachability.
   - `app/components/testimonials.tsx` and `app/components/specialized-services.tsx` call `dbConnect()` without guarding with `isMongoConfigured()`, whereas `getDestinations()` and `getHospitality()` check `isMongoConfigured()`.
   - `specialized-services.tsx` and `upcoming-project.tsx` call `noStore()`, forcing the homepage `/` to opt out of static optimization.
3. **Inconsistent Dynamic Route ID Parsing (`app/api/*/[id]/route.ts`):** `destinations`, `vehicles`, `events`, and `visas` API handlers parse `Number(id)` directly instead of using `lib/route-id.ts` (`parseItemId()`), which `hospitality/[id]` and `restaurants/[id]` already use.
4. **Unused Import & Broken Link Targets:**
   - `app/destinations/page.tsx:2` has unused import `OurServices from "../components/services"`.
   - `app/destinations/[id]/page.tsx:246` points "Enquire Now" to `/contact` instead of `/enquiry?destination=...` or `/enquiry`.
   - `app/components/detail-client.tsx` passes `item.details` to `dangerouslySetInnerHTML` relying on callers (`withSanitizedDetails`), whereas consistent defensive sanitization in `sanitizeRichHtml` should apply everywhere.
   - `app/pednecar/page.tsx:184` contains legacy text `"GoiCar Head Office"` instead of `"PedneCar Head Office"` / KonkanArabia Goa Fleet Desk.
5. **Admin Form Field Parity:** `app/admin/destinations/new/page.tsx` and `[id]/page.tsx` do not render inputs for `priceMin` / `priceMax` even though the Mongoose `Destination` schema supports them.
6. **CSP & Cloudinary Media Upload Readiness:** Current admin editors paste image URLs rather than providing direct secure file upload endpoints (needed for Resumes, Partner KYC, Gallery, and Employee Documents with MIME/size validation + Cloudinary or sanitized binary storage).
7. **Image Element Lint Warnings (15 warnings):** Admin forms and `app/components/partners.tsx` use raw `<img>` tags triggering `@next/next/no-img-element`.
8. **Navigation Dead-End & Accessibility:** Header `Our Services` top-level item needs clean non-broken landing/dropdown behavior, active-link contrast, keyboard focus trapping, and mobile drawer clarity under the 9-group target IA.

---

## 6. Feature Gap Analysis (Existing vs. Missing)

### 6.1 Phase 2 — Company & Information Pages + Legal + Core Navigation
| Feature / Page | Status | Target / Action Plan (No Duplication) |
| --- | --- | --- |
| About Us (`/about`) | Exists | Enhance internal links to Story, Mission, Leadership, Team, Careers, Certifications |
| Our Story (`/story`) | Missing | Create grounded in verified `about/page.tsx` + `generate-company-profile.js` milestones + editable sections |
| Mission & Vision (`/mission-vision`) | Missing | Dedicated page expanding values, quality commitments & NIDHI pledge |
| Leadership (`/leadership`), Board (`/board`), Our Team (`/team`), Team Profile (`/team/[slug]`) | Missing | Backed by `TeamMember` model (seeded/managed via Admin; verified Eva Perez alliance + clearly marked editable placeholders for executive/department roles); department filter + LinkedIn links |
| Employee Directory (`/directory` & `/employee/directory`) | Missing | Authenticated/controlled directory (avoiding exposure of private staff emails/phones publicly unless flagged public directory profile) |
| Careers (`/careers`), Job Openings (`/careers/jobs`), Job Details (`/careers/[slug]`), Apply (`/careers/[slug]/apply` or interactive drawer/page), Internships (`/careers/internships`) | Missing | Backed by `JobPosting` & `JobApplication` models; department/location filters; resume upload (PDF/DOC/DOCX validated); `JobPosting` JSON-LD when active DB vacancies exist; Admin Recruitment CRUD |
| News & Updates (`/news`), Press & Media (`/press`) | Missing | Backed by `ContentPost` (`type: 'news' | 'press'`) + public company announcements |
| Blog (`/blog`, `/blog/[slug]`) | Missing (in target Resources nav) | Backed by `ContentPost` (`type: 'blog'`) + Admin Blog Management |
| Company Gallery (`/gallery`) | Missing | Filterable gallery reusing curated `public/` hospitality, destination, fleet, food, and resort photography + DB `GalleryItem` model |
| Testimonials (`/testimonials`) | Partial (home section only) | Dedicated showcase pulling approved `Review` documents + moderated submission CTA |
| FAQs (`/faqs`) | Missing | Searchable & categorized accordion covering Holidays, PedneCar, Hospitality, Franchise, Visa & Portals |
| Contact Directory (`/contact-directory`) | Missing | Verified Malvan, Vashi Corporate HQ, Goa Fleet Desk, Dubai Desk, European Alliance & division emails/desks |
| Certifications & Licenses (`/certifications`) | Partial (home badges only) | Full compliance showcase presenting verified CIN, PAN, TAN, GSTIN, Udyam PDF, MTDC PDF, Goa Tourism, NIDHI, GeM |
| Legal & Policy Pages (9 pages) | Missing | `/privacy-policy`, `/terms-and-conditions`, `/cancellation-policy`, `/refund-policy`, `/cookie-policy`, `/disclaimer`, `/booking-terms`, `/franchise-terms`, `/data-protection` — editable sections + explicit `[COMPANY LEGAL REVIEW REQUIRED]` notice |
| Custom 404 Page (`app/not-found.tsx`) | Missing | Branded recovery page with quick division links & search/contact CTA |
| Main Navigation & 5 Global CTAs (Phase 8) | Partial mismatch | Refactor `Header` + `Footer` cleanly: 9 main items (`Home`, `About Us`, `Holidays`, `PedneCar`, `Hospitality`, `Franchise`, `Corporate`, `Resources`, `Contact Us`) + CTA bar (`Book Now`, `Get a Quote`, `Become a Partner`, `Franchise Enquiry`, `Careers`) |

### 6.2 Phase 3 & 4 Roadmap — Business Divisions & Dedicated Sub-Pages
Existing landing pages (`/destinations`, `/pednecar`, `/vehicles`, `/hospitality`, `/restaurants`, `/franchise`, `/visas`, `/events`, `/europe-joint-venture`, `/partners`) are **preserved** and linked cleanly from new sub-pages and clean redirects/routes:
- **A. Holidays & Tourism (`/holidays/*`):** Reuse `Destination` & `Visa` collections via category/experience filters (`domestic`, `international`, `group`, `honeymoon`, `family`, `corporate`), Custom Tour Builder (`/holidays/custom-tours` interactive itinerary request form → `Enquiry` / `Booking`), Destination Weddings (`/holidays/destination-weddings`), Visa Assistance (`/visas` + `/holidays/visa-assistance` link/alias), Travel Insurance & Documents Checklist (`/holidays/travel-insurance`, `/holidays/documents-checklist`), Special Offers (`/holidays/offers`), plus `/destinations/[id]` + `/enquiry`.
- **B. PedneCar – Transportation (`/pednecar/*`):** Preserve `/pednecar` & `/vehicles/*`; add Fleet (`/vehicles` & `/pednecar/fleet`), Airport Transfers (`/pednecar/airport-transfers`), One-Way / Round-Trip / Outstation / Hourly Rental service pages, interactive Fare Calculator (`/pednecar/fare-calculator` with clear `[INDICATIVE ESTIMATE — CONFIGURABLE RATES]` disclaimer & quote pre-fill to `/enquiry/vehicle-rental`), Corporate Transportation (`/pednecar/corporate`), Fleet Partner Registration & Driver Careers (cross-linked cleanly to `/partner/register` and `/careers`).
- **C. Hotels & Hospitality (`/hospitality/*`):** Preserve `/hospitality` & `/hospitality/[id]`; add Room Types & Room Availability (`/hospitality/rooms`, `/hospitality/availability`), Hotel Booking Enquiries (`/enquiry/hospitality`), Resort Offers (`/hospitality/offers`), Property Management & List Your Property (`/hospitality/property-management`, `/hospitality/list-your-property`), Water Sports & Activities/Experiences (`/hospitality/experiences`).
- **D. Food & Restaurants (`/restaurants/*`):** Preserve `/restaurants` & `/restaurants/[id]`; add Locations (`/restaurants/locations`), Restaurant Menu (`/restaurants/menu`), Food Ordering Enquiries (`/restaurants/order`), Table Reservations (`/restaurants/reservations`), Gallery (`/restaurants/gallery`), Culinary Franchise link (`/franchise`).
- **E. Franchise (`/franchise/*`):** Preserve `/franchise`; add Investment Models (`/franchise/models`), Process (`/franchise/process`), Eligibility (`/franchise/eligibility`), Franchise FAQs (`/franchise/faqs`), Locations (`/franchise/locations`), Online Application & Application Tracking (`/franchise/apply`, `/franchise/track`), Training & Support (`/franchise/support`), Franchise Partner Portal link (`/partner`).
- **F. Corporate & International Business (`/corporate/*`):** Corporate Travel (`/corporate/travel`), Corporate Events (`/events` & `/corporate/events`), Destination Weddings, B2B Partnerships (`/partners` & `/corporate/b2b`), International Partnerships (`/corporate/international`), Joint Ventures (`/europe-joint-venture` & `/corporate/joint-ventures`), Investor Relations (`/corporate/investor-relations` — with verified statutory structure & explicit placeholders), Corporate Governance (`/corporate/governance`), Global Offices (`/corporate/global-offices`).

### 6.3 Phase 5–8 Portals & Administration
- **Shared Multi-Role Auth & RBAC (`lib/portal-auth.ts`, `lib/models/User.ts`, `lib/models/AuditLog.ts`):**
  - Scrypt password hashing (`crypto.scryptSync` with per-user random salt + timing-safe comparison), HTTP-only HMAC-signed session cookie + revocable `UserSession` collection in MongoDB, password-reset token model (`PasswordResetToken`) dispatched via Resend email, and role checks (`customer`, `employee`, `manager`, `hr`, `partner`, `admin`).
  - Keep existing `admin_session` (`ADMIN_PASSWORD`) working seamlessly alongside user-backed `admin` role accounts so existing admin access and `tests/admin-auth.test.ts` never break.
- **Customer Portal (`/portal/*`):** Register, Login, Forgot/Reset Password, Dashboard, Profile, My Bookings, Booking History, Manage Bookings, Saved Destinations & Packages, Travel Documents upload/download, Invoices (printable/PDF breakdown), Payment Status, Notifications, Support Tickets, Customer Feedback (`Review`).
- **Employee Portal (`/employee/*`):** Login, Dashboard, My Profile, Employee Directory, Department View, Attendance (Check-in / Check-out timestamps), Leave Management & Manager/HR Approval queue, Payroll & Payslips viewer (admin-uploaded/generated records), Task Management, Employee Documents, Performance Management, Company Announcements, Internal Notifications. Role enforcement differentiates `employee`, `manager`, `hr`, and `admin`.
- **Partner & Vendor Portal (`/partner/*`):** Multi-type registration (Hotel, Resort, Vehicle Owner, Driver, Travel Agent, Restaurant Franchisee, Tourism Operator, Business Partner), KYC Document Submission, Application Review Status, Dashboard, Profile, Service/Inventory Management, Assigned Enquiries, Performance Reports, Notifications.
- **Centralized Admin Dashboard (`/admin/*`):** Extend existing `/admin` tabs into modular sub-routes (`/admin/overview`, `/admin/users`, `/admin/employees`, `/admin/roles`, `/admin/careers`, `/admin/applications`, `/admin/bookings`, `/admin/enquiries`, `/admin/crm`, `/admin/customers`, `/admin/packages`, `/admin/destinations`, `/admin/hospitality`, `/admin/rooms`, `/admin/fleet`, `/admin/drivers`, `/admin/restaurants`, `/admin/franchise`, `/admin/partners`, `/admin/payments`, `/admin/invoices`, `/admin/refunds`, `/admin/content`, `/admin/blog`, `/admin/gallery`, `/admin/testimonials`, `/admin/notifications`, `/admin/reports`, `/admin/audit-logs`, `/admin/settings`) — preserving all existing CRUD modules and wrapping every sensitive operation in `requireAdmin()` + `AuditLog`.

---

## 7. Phased Implementation Execution Plan (Phases 2–9)

To stay aligned with the requested Execution Strategy:

1. **Phase 2 — Missing Public Company Pages, Legal Pages, Custom 404, Layout Separation & Main Navigation**
   - Separate public chrome (`Header`, `Footer`, `TravelChat`) from internal `/admin`, `/portal`, `/employee`, and `/partner` portals.
   - Fix `app/layout.tsx` metadata duplication issues, `public/site.webmanifest`, `app/pednecar/page.tsx` typo, unused import in `app/destinations/page.tsx`, `parseItemId()` on all `[id]` API routes, and offline-safe DB guards (`isMongoConfigured()` + graceful error fallback) on `/events`, `testimonials`, `specialized-services`.
   - Implement Company & Info pages (`/story`, `/mission-vision`, `/faqs`, `/contact-directory`, `/certifications`, `/gallery`, `/testimonials`, `/news`, `/press`, `/blog`) and all 9 Legal & Policy pages (with `[COMPANY LEGAL REVIEW REQUIRED]` notices) + `app/not-found.tsx`.
   - Upgrade `Header` & `Footer` to the 9-group navigation hierarchy + 5 global CTA buttons with mobile drawer and WCAG keyboard accessibility.
2. **Phase 3 — Careers & Team Management Modules**
   - Add `TeamMember`, `JobPosting`, `JobApplication`, `AuditLog` schemas, Zod validators, safe file-upload handler for resumes (`/api/upload/resume` / server storage or Cloudinary signed handling with strict MIME/size checks), and APIs.
   - Build `/team`, `/leadership`, `/board`, `/directory`, `/team/[slug]`, `/careers`, `/careers/internships`, `/careers/[slug]`, and Admin Careers & Team management panels; inject `JobPosting` structured data on active real postings.
3. **Phase 4 — Business Division Pages & Interactive Tools**
   - Expand Holidays (`/holidays/*` + Custom Tour Builder), PedneCar (`/pednecar/*` + Fare Calculator), Hospitality (`/hospitality/*` + Availability & List Your Property), Food & Restaurants (`/restaurants/*` + Reservations & Ordering Enquiries), Franchise (`/franchise/*` + Application Tracking), and Corporate/International (`/corporate/*`) linking cleanly to existing catalog & enquiry backends.
4. **Phase 5 — Customer Portal**
   - Implement `User`, `UserSession`, `PasswordResetToken`, `Booking`, `Invoice`, `SupportTicket`, `Notification`, `SavedItem` models and `/portal/*` pages with strict customer RBAC, invoice downloads, saved packages, and support ticket workflows.
5. **Phase 6 — Employee Management Portal**
   - Implement `EmployeeProfile`, `Department`, `AttendanceRecord`, `LeaveRequest`, `EmployeeTask`, `PayrollRecord`, `PerformanceReview`, `Announcement` models and `/employee/*` pages with `employee`/`manager`/`hr`/`admin` permission separation.
6. **Phase 7 — Partner & Vendor Portal**
   - Implement `PartnerProfile`, `PartnerDocument`, `PartnerService` models and `/partner/*` onboarding, KYC submission, application review, enquiry routing, and partner analytics.
7. **Phase 8 — Centralized Admin Dashboard**
   - Reorganize `/admin` into full sidebar-navigated modular sections covering every requested operational module (Users, Roles, Recruitment, Bookings, CRM, Fleet, Drivers, Rooms, Payments/Invoices/Refunds, CMS/Blog/Gallery, Reports, Audit Logs, Website Settings) with end-to-end CRUD and audit trails.
8. **Phase 9 — SEO, Security, Optimization & Full Verification**
   - Update `sitemap.ts`, `robots.ts`, canonical URLs, JSON-LD alignment, `PUBLIC_ACTIONS` & portal auth test coverage, upload/CSRF/XSS verification, link & console audit, build, lint, typecheck, and Vitest full-suite verification.

---

## 8. Immediate Phase 1 Blockers / Items Requiring Stakeholder Confirmation

1. **Legal Entity Suffix Clarification:** Confirm whether statutory legal documents should uniformly use `KonkanArabia Hospitality & Holiday Management Private Limited` (CIN `U55101PN2023PTC225460`, per `scripts/generate-company-profile.js`) or `(OPC) Private Limited` (per `README.md`).
2. **Placeholder Content Review:** Executive/leadership bios, non-verified testimonials, specific franchise fee tiers not already published on `/franchise`, and all 9 legal/policy pages will require company sign-off and legal counsel review before production launch.
3. **Live Services in Deployment Environment:** MongoDB Atlas SRV (`MONGO_URI`), Resend (`RESEND_API_KEY`), Cloudinary (`CLOUDINARY_*`), and Gemini (`GEMINI_API_KEY`) require open network access when verifying live database seeding, email delivery, and cloud uploads outside this sandbox.
4. **Next.js Build Engine on Windows:** Turbopack (`next build`) hits Windows junction permission restrictions inside sandboxed environments (`os error 5`); `npx next build --webpack` must be used for local sandbox build verification alongside resolving build-time offline DB guards.

---

## 9. Implementation Summary (Phases 1–9)

All architectural phases specified in the enhancement plan have been implemented across the existing Next.js 16 + Mongoose + Tailwind v4 stack while preserving existing design tokens, routes, and working integrations:

- **Company, Information & Legal Pages:** `/story`, `/mission-vision`, `/leadership`, `/board`, `/team`, `/team/[slug]`, `/directory`, `/careers`, `/careers/internships`, `/careers/[slug]`, `/careers/[slug]/apply`, `/news`, `/press`, `/blog`, `/gallery`, `/testimonials`, `/faqs`, `/contact-directory`, `/certifications`, `app/not-found.tsx`, and all 9 legal policy pages flagged `[COMPANY LEGAL REVIEW REQUIRED]`.
- **Business Divisions:** Expanded `/holidays/*`, `/pednecar/*`, `/hospitality/*`, `/restaurants/*`, `/franchise/*` (including `/franchise/apply` + `/franchise/track`), and `/corporate/*` with interactive Custom Tour Builder, Documents Checklist, Indicative PedneCar Fare Calculator, and backend-connected enquiry forms.
- **Role-Separated Portals (`/portal/*`, `/employee/*`, `/partner/*`):** Scrypt password hashing, HMAC-signed revocable `UserSession` cookies (`ka_portal_session`), Resend password reset flow (`PasswordResetToken`), customer self-service (`Booking`, `Invoice`, `SavedItem`, `TravelDocument`, `SupportTicket`, `CustomerFeedback`, `PortalNotification`), internal staff workflows (`Department`, `AttendanceRecord`, `LeaveRequest`, `PayrollRecord`, `EmployeeTask`, `EmployeeDocument`, `PerformanceReview`, `Announcement` across `employee` / `manager` / `hr` / `admin`), and partner vendor portal (`PartnerProfile`, `PartnerDocument`, `PartnerService`, `PartnerEnquiry`).
- **Centralized Admin Hub (`/admin/*`):** Preserved all existing inventory, enquiry, translation, and review tabs alongside `/admin/overview`, `/admin/users`, `/admin/bookings`, `/admin/partners`, `/admin/careers`, `/admin/team`, `/admin/cms`, `/admin/audit-logs`, and `/admin/settings`, every server action protected by `requireAdmin()` and logged in `AuditLog`.
- **SEO, Security & Verification:** `app/robots.ts` and `app/sitemap.ts` isolate private/authenticated portal paths (`/admin`, `/portal`, `/employee`, `/partner`, `/api`, `/thank-you`), `JobPosting` JSON-LD emits solely for verified live open roles, rich HTML uses allow-list `sanitizeRichHtml`, and uploads validate extensions, MIME types, magic bytes, and size limits (`lib/upload-validation.ts`).

