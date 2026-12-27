# SEO & Search Engine Optimization

This document outlines the search engine optimization strategy, structured data implementations, and indexing rules for `tours-travel-website`.

---

## 1. Metadata Architecture

Metadata is defined using the Next.js Metadata API in `app/layout.tsx` and extended on individual route pages:

- **Canonical URL:** Base domain configured as `https://konkanarabiahospitalitygroup.com`.
- **Title Template:** `%s | KonkanArabia Hospitality Group` ensures unique, brand-aligned page titles across all domestic and international tour pages.
- **OpenGraph & Twitter Cards:** Complete metadata including `og:image`, `og:type="website"`, and `twitter:card="summary_large_image"`.
- **Favicons & Manifest:** Full PWA iconography set in `public/` (`favicon.ico`, `apple-touch-icon.png`, `android-chrome-192x192.png`, `site.webmanifest`).
- **Search Console Verification:** Public HTML verification meta tag configured via `metadata.verification.google` in [`app/layout.tsx`](file:///c:/Users/manth/tours-travel-website/app/layout.tsx#L43-L45) for the verified URL-prefix property `https://konkanarabiahospitalitygroup.com/`.

---

## 2. JSON-LD Structured Data

To provide rich search snippets and entity understanding for search engines, structured data schemas are dynamically injected via [`lib/structured-data.ts`](file:///c:/Users/manth/tours-travel-website/lib/structured-data.ts):

| Schema Type | Context / Route | Purpose |
| :--- | :--- | :--- |
| `TravelAgency` | Global root layout | Organization identity, legal name, contact phone, operating hours, and logo. |
| `TouristTrip` | Tour & Destination pages | Itinerary steps, destination geography, tour provider, and pricing. |
| `AutoRental` | PedneCar vehicle fleet (`/pednecar`) | Taxi and self-drive vehicle models, passenger capacity, and base rental rates. |
| `BreadcrumbList` | Category and detail pages | Hierarchical navigational trails for search result breadcrumbs. |
| `FAQPage` | FAQ sections and enquiry guides | Structured question-and-answer accordions for search result rich answers. |

---

## 3. Crawling & Indexing Rules

### Robots Configuration (`app/robots.ts`)
- Allows indexing of all public landing, tour, vehicle, and informational pages.
- Strictly disallows crawling of administrative routes (`/admin`, `/admin/*`) and API endpoints (`/api/*`).
- Points search bots directly to the dynamic sitemap:
  ```ts
  sitemap: 'https://konkanarabiahospitalitygroup.com/sitemap.xml'
  ```

### Dynamic Sitemap (`app/sitemap.ts`)
- Generates standard XML sitemap dynamically at runtime.
- Emits entries for static pages with appropriate `changeFrequency` and `priority`:
  - Homepage: `priority: 1.0`, `changeFrequency: 'weekly'`
  - Tour destinations & fleet: `priority: 0.9`, `changeFrequency: 'weekly'`
  - Hospitality & Franchises: `priority: 0.8`, `changeFrequency: 'monthly'`
  - Policy & legal pages: `priority: 0.5`, `changeFrequency: 'yearly'`

---

## 4. Performance & Core Web Vitals

- **Zero Layout Shift:** Image dimensions and hero elements reserve explicit spatial aspect ratios.
- **Font Optimization:** Next.js font loader (`next/font/google`) automatically self-hosts `Playfair Display` and `Inter`, preventing render-blocking external Google Fonts roundtrips.
- **Micro-Interactions:** Animations run on GPU-accelerated CSS properties (`transform`, `opacity`) via Framer Motion, avoiding expensive layout reflows during scroll.
- **Live Mobile PageSpeed (2026-12-27):** After compressing 30 `public/` images (`-46.66 MB`) and optimizing Hero `sizes`/`LCP`, mobile PageSpeed improved from `68` (`LCP 70.0 s`) to **`Performance 95 · Accessibility 89 · Best Practices 96 · SEO 100`** (`LCP 1.9 s`, `FCP 1.1 s`, `CLS 0`, `TTFB 980 ms`, `Speed Index 5.0 s`).

---

## 5. Admin SEO & Marketing Suite (`/admin/marketing`)

- **Read-only live SEO audits:** Crawls `robots.txt`, `sitemap.xml` (**67 live URLs** verified & submitted in Search Console as **`Success`**), titles/duplicates, meta descriptions/duplicates, canonicals, heading hierarchy, missing alt text, broken links, and JSON-LD types (`/admin/marketing/seo-audit`).
- **Draft-only workflow:** Findings appear in `/admin/marketing/seo-optimization` with Gemini-drafted title/meta/HTML fixes, approval status, and Excel-ready UTF-8 BOM CSV/Markdown exports.
- **Live integrations & generators:** Connected Google Search Console (`https://konkanarabiahospitalitygroup.com/`), GA4 (`571729844` / `G-WSDKR6VBTE`), PageSpeed Insights runner (`GOOGLE_PAGESPEED_API_KEY`), daily cron workflow (`.github/workflows/marketing-cron.yml`), Local SEO NAP checker & GBP checklist, Schema Markup Generator (`/admin/marketing/schema`), Keyword Research, and Competitor Analysis. See [`docs/AI-MARKETING-PLATFORM.md`](file:///c:/Users/manth/tours-travel-website/docs/AI-MARKETING-PLATFORM.md).
