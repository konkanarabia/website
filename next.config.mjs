import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isDev = process.env.NODE_ENV !== 'production';

// Static CSP (no nonce): most pages are statically rendered, and nonces need
// dynamic rendering on every request. Next's inline bootstrap scripts, the
// gtag snippet and JSON-LD therefore need 'unsafe-inline' for scripts. The
// policy still blocks plugins, <base> hijacking, framing, off-site form posts
// and scripts/connections to hosts not listed here.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // GA4 hosts per Google's CSP guide (the wildcards don't cover the bare domains).
  "connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://www.google.com https://currency-converter-backend-app-api.vercel.app",
  'frame-src https://www.google.com',
  "media-src 'self' https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: __dirname,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/franchise.html',
        destination: '/franchise',
        permanent: true,
      },
      {
        // The old /hotels page was template filler; hotel stays live under /hospitality.
        source: '/hotels',
        destination: '/hospitality',
        permanent: true,
      },
      { source: '/holidays/domestic', destination: '/destinations', permanent: true },
      { source: '/holidays/international', destination: '/destinations', permanent: true },
      { source: '/holidays/group', destination: '/destinations', permanent: true },
      { source: '/holidays/honeymoon', destination: '/destinations', permanent: true },
      { source: '/holidays/family', destination: '/destinations', permanent: true },
      { source: '/holidays/corporate', destination: '/destinations', permanent: true },
      { source: '/holidays/destination-weddings', destination: '/events', permanent: true },
      { source: '/holidays/offers', destination: '/destinations', permanent: true },
      { source: '/holidays/travel-insurance', destination: '/holidays/documents-checklist', permanent: true },
      { source: '/holidays/visa-assistance', destination: '/visas', permanent: true },
      { source: '/pednecar/fleet', destination: '/vehicles', permanent: true },
      { source: '/pednecar/taxi-services', destination: '/pednecar', permanent: true },
      { source: '/pednecar/airport-transfers', destination: '/pednecar', permanent: true },
      { source: '/pednecar/one-way', destination: '/pednecar', permanent: true },
      { source: '/pednecar/round-trip', destination: '/pednecar', permanent: true },
      { source: '/pednecar/outstation', destination: '/pednecar', permanent: true },
      { source: '/pednecar/hourly-rental', destination: '/pednecar', permanent: true },
      { source: '/pednecar/corporate', destination: '/pednecar', permanent: true },
      { source: '/pednecar/fleet-partner', destination: '/partner/register', permanent: true },
      { source: '/pednecar/driver-careers', destination: '/careers', permanent: true },
      { source: '/hospitality/rooms', destination: '/hospitality', permanent: true },
      { source: '/hospitality/availability', destination: '/hospitality', permanent: true },
      { source: '/hospitality/offers', destination: '/hospitality', permanent: true },
      { source: '/hospitality/property-management', destination: '/hospitality', permanent: true },
      { source: '/hospitality/list-your-property', destination: '/partner/register', permanent: true },
      { source: '/hospitality/experiences', destination: '/hospitality', permanent: true },
      { source: '/hospitality/water-sports', destination: '/hospitality', permanent: true },
      { source: '/restaurants/locations', destination: '/restaurants', permanent: true },
      { source: '/restaurants/menu', destination: '/restaurants', permanent: true },
      { source: '/restaurants/order', destination: '/restaurants', permanent: true },
      { source: '/restaurants/reservations', destination: '/restaurants', permanent: true },
      { source: '/restaurants/gallery', destination: '/gallery', permanent: true },
      { source: '/franchise/models', destination: '/franchise', permanent: true },
      { source: '/franchise/process', destination: '/franchise', permanent: true },
      { source: '/franchise/eligibility', destination: '/franchise', permanent: true },
      { source: '/franchise/faqs', destination: '/faqs', permanent: true },
      { source: '/franchise/locations', destination: '/franchise', permanent: true },
      { source: '/franchise/support', destination: '/franchise', permanent: true },
      { source: '/corporate/travel', destination: '/holidays', permanent: true },
      { source: '/corporate/events', destination: '/events', permanent: true },
      { source: '/corporate/international', destination: '/partners', permanent: true },
      { source: '/corporate/joint-ventures', destination: '/europe-joint-venture', permanent: true },
      { source: '/corporate/investor-relations', destination: '/certifications', permanent: true },
      { source: '/corporate/governance', destination: '/certifications', permanent: true },
      { source: '/corporate/global-offices', destination: '/contact', permanent: true },
      { source: '/careers/internships', destination: '/careers', permanent: true },
      // Streamlined public route consolidations
      { source: '/story', destination: '/about#our-story', permanent: true },
      { source: '/mission-vision', destination: '/about#values', permanent: true },
      { source: '/leadership', destination: '/team', permanent: true },
      { source: '/board', destination: '/team', permanent: true },
      { source: '/directory', destination: '/team', permanent: true },
      { source: '/contact-directory', destination: '/contact', permanent: true },
      { source: '/corporate', destination: '/partners', permanent: true },
      { source: '/corporate/partnerships', destination: '/partners#b2b-enquiry', permanent: true },
      { source: '/holidays/documents-checklist', destination: '/visas', permanent: true },
      { source: '/franchise/apply', destination: '/franchise', permanent: true },
      { source: '/franchise/track', destination: '/franchise#track', permanent: true },
      { source: '/news', destination: '/blog', permanent: true },
      { source: '/press', destination: '/certifications', permanent: true },
      { source: '/data-protection', destination: '/privacy-policy', permanent: true },
      { source: '/cookie-policy', destination: '/privacy-policy', permanent: true },
      { source: '/booking-terms', destination: '/terms-and-conditions', permanent: true },
      { source: '/franchise-terms', destination: '/terms-and-conditions', permanent: true },
      { source: '/disclaimer', destination: '/terms-and-conditions', permanent: true },
      { source: '/cancellation-policy', destination: '/refund-policy', permanent: true },
      { source: '/team/meerabai-mahadev-ankolekar', destination: '/team/meera-pednekar', permanent: true },
    ];
  },
};

export default nextConfig;
