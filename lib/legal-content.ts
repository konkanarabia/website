import { COMPANY_INFO, OFFICE_LOCATIONS } from './corporate-data';
import type { LegalSection } from '@/components/site/LegalDocumentLayout';

const HQ = OFFICE_LOCATIONS[0].address;
const EMAIL = COMPANY_INFO.emails.primary;

export const LEGAL_PAGE_CONTENT: Record<
  string,
  { title: string; description: string; sections: LegalSection[] }
> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    description:
      'How KonkanArabia Hospitality Group collects, uses, safeguards, and retains information submitted through our digital platforms.',
    sections: [
      {
        id: 'scope-and-controller',
        heading: 'Scope & Data Controller',
        paragraphs: [
          `This Privacy Policy describes how ${COMPANY_INFO.legalName} (CIN: U55101PN2023PTC225460), together with its operating divisions including PedneCar, managed hospitality properties, culinary franchise channels, and international desk KonkanArabia Tourism LLC (Dubai), handles personal information across konkanarabiahospitalitygroup.com and associated customer, employee, and partner portals.`,
        ],
      },
      {
        id: 'information-collected',
        heading: 'Information We Collect',
        paragraphs: [
          'Depending on the service you request, we may collect personal and operational data necessary to deliver travel, transport, hospitality, visa, career, or business partnership services:',
        ],
        bullets: [
          'Enquiry & Contact Details: full name, email address, telephone number, travel dates, passenger counts, budget ranges, and message contents.',
          'Portal & Verification Records: authentication credentials, role-scoped profile details, travel documents uploaded for bookings/visas, and partner KYC records.',
          'Technical & Security Telemetry: anonymous session identifiers used for internal traffic analytics, rate limiting, and anti-spam verification.',
        ],
      },
      {
        id: 'how-we-use-data',
        heading: 'Purpose of Processing',
        paragraphs: [
          'Submitted details are used solely to respond to booking enquiries, coordinate third-party travel/hotel/transport suppliers, process approved recruitment or partner onboarding workflows, emit transactional notifications, and protect platform endpoints from automated abuse.',
        ],
      },
      {
        id: 'data-retention-and-rights',
        heading: 'Retention, Security & Your Rights',
        paragraphs: [
          `Access to enquiry, booking, and applicant data is restricted to authorized staff under role-based controls. To request access, correction, or deletion of personal records (subject to statutory tourism and tax retention requirements in India/UAE), write to ${EMAIL} or ${HQ}.`,
        ],
      },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    description:
      'General rules governing access to konkanarabiahospitalitygroup.com, content intellectual property, acceptable use, and service scope.',
    sections: [
      {
        id: 'acceptance',
        heading: 'Acceptance of Terms',
        paragraphs: [
          `By accessing or using ${COMPANY_INFO.website}, you agree to be bound by these Terms and Conditions and applicable laws governing commercial operations of ${COMPANY_INFO.legalName}.`,
        ],
      },
      {
        id: 'platform-services',
        heading: 'Nature of Online Listings & Quotes',
        paragraphs: [
          'Destination packages, hospitality listings, PedneCar vehicle categories, visa guidance, and restaurant showcases displayed online represent general service portfolios and indicative planning information. Written confirmation, availability verification, and itemized commercial quotes issued by authorized representatives govern all confirmed transactions.',
        ],
      },
      {
        id: 'acceptable-use',
        heading: 'Acceptable Website Conduct',
        paragraphs: ['Users must not engage in prohibited or abusive platform activity:'],
        bullets: [
          'Submitting automated spam enquiries, forged contact credentials, or unauthorized scraping requests.',
          'Attempting to probe, bypass, or disrupt authentication, session tokens, upload filters, or administrative routes.',
          'Reproducing registered marks, brand photography, or proprietary company documentation without prior written consent.',
        ],
      },
      {
        id: 'governing-law',
        heading: 'Jurisdiction & Counsel Review Note',
        paragraphs: [
          'Subject to final legal counsel verification for specific domestic vs. UAE service contracts, general disputes arising from website usage shall be subject to competent courts in Maharashtra, India.',
        ],
      },
    ],
  },
  'cancellation-policy': {
    title: 'Cancellation Policy',
    description:
      'Framework outlining cancellation notices, supplier charges, force majeure handling, and division-specific booking rules.',
    sections: [
      {
        id: 'cancellation-notice',
        heading: 'Written Cancellation Requirement',
        paragraphs: [
          `All requests to cancel or reschedule confirmed holiday packages, hotel stays, PedneCar fleet bookings, or event engagements must be submitted in writing via our official booking email (${EMAIL}) referencing your confirmed booking or enquiry reference.`,
        ],
      },
      {
        id: 'supplier-penalties',
        heading: 'Third-Party Supplier & Seasonal Rules',
        paragraphs: [
          'Hospitality and travel arrangements involve third-party airlines, hotels, cruise lines, immigration authorities, and transport partners whose cancellation windows apply alongside KonkanArabia administrative fees:',
        ],
        bullets: [
          'Airfares & Peak-Season Hotel Inventory: Certain discounted tickets and peak-date coastal/international resort rooms may carry strict 100% non-refundable supplier conditions communicated at quote confirmation.',
          'PedneCar Vehicle & Airport Transfers: Written cancellation notice should be communicated to the Mapusa Goa Fleet Desk (+91 86258 07465) prior to vehicle dispatch.',
          'Visa Assistance Fees: Government embassy/immigration application charges are non-refundable once filed with authorities.',
        ],
      },
      {
        id: 'custom-schedules',
        heading: 'Confirmed Itemized Schedule Precedence',
        paragraphs: [
          'Because itineraries vary between domestic Konkan/Goa trips and international Dubai/European bookings, the explicit cancellation slab stated on your issued written Proforma Invoice or Booking Confirmation always supersedes general summary guidance. Exact numeric penalty percentages are intentionally omitted from this template until ratified by management.',
        ],
      },
    ],
  },
  'refund-policy': {
    title: 'Refund Policy',
    description:
      'Eligibility guidelines, settlement workflows, supplier recovery dependencies, and payment channels for approved refunds.',
    sections: [
      {
        id: 'refund-eligibility',
        heading: 'Refund Eligibility',
        paragraphs: [
          'Approved refunds apply only to verified refundable balances after deducting applicable third-party supplier cancellation penalties, non-refundable visa/government fees, payment gateway processing charges, and documented service charges set out in the confirmed booking agreement.',
        ],
      },
      {
        id: 'settlement-process',
        heading: 'Processing & Settlement Channels',
        paragraphs: [
          'Refunds are credited strictly to the original remitter account or payment source used for the booking settlement, following receipt of finalized credit confirmations from involved airlines, hotels, or overseas DMCs.',
        ],
      },
      {
        id: 'no-shows',
        heading: 'No-Shows & Unutilized Services',
        paragraphs: [
          'Partial trip curtailments, unused sightseeing vouchers, missed airport pickups where no prior delay notice was provided, or hotel no-shows are generally ineligible for refund unless explicitly recovered from the respective supplier in writing.',
        ],
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    description:
      'Transparency on cookies and browser storage used for security sessions, localization preferences, and optional site telemetry.',
    sections: [
      {
        id: 'essential-cookies',
        heading: 'Strictly Necessary Session Cookies',
        paragraphs: [
          'Authenticated portal routes rely on HTTP-only, HMAC-signed security cookies (such as session tokens) to verify logged-in users and protect accounts against cross-site or unauthorized requests.',
        ],
      },
      {
        id: 'preference-storage',
        heading: 'Localization & Currency Preferences',
        paragraphs: [
          'Our internationalization and multi-currency UI stores your chosen display language and currency in browser storage so holiday prices and translated interfaces remain consistent as you browse.',
        ],
      },
      {
        id: 'analytics-tags',
        heading: 'Analytics & Performance Measurement',
        paragraphs: [
          'The site includes internal page-view tracking (/api/track) skipping private administrative workspaces, as well as Google Tag Manager / Google Analytics (G-K09V6901MT) as configured in the application layout. You may control analytics cookies using your browser settings.',
        ],
      },
    ],
  },
  disclaimer: {
    title: 'Website & Travel Disclaimer',
    description:
      'Clarifications on indicative travel pricing, visual media, third-party operational changes, and AI-assisted travel tips.',
    sections: [
      {
        id: 'indicative-pricing',
        heading: 'Indicative Pricing & Dynamic Availability',
        paragraphs: [
          'All starting prices, hotel availability calendars, and multi-currency conversions shown across the website are provided for planning reference only and do not constitute a binding offer until confirmed in an official written quotation.',
        ],
      },
      {
        id: 'weather-ai-tools',
        heading: 'Travel Assistant & Packing Information',
        paragraphs: [
          'Interactive utilities such as Aura Travel Chat and Weather/Packing advisories offer general planning suggestions and must not be treated as official aviation, health, entry/visa, or legal advice. Always verify current government travel advisories before departure.',
        ],
      },
      {
        id: 'project-timelines',
        heading: 'Upcoming Developments & External Links',
        paragraphs: [
          'Pre-opening project timelines (such as Resort SuvarnKonkan Palace targeted for 2027) and architectural imagery represent current development plans subject to regulatory and construction schedules.',
        ],
      },
    ],
  },
  'booking-terms': {
    title: 'Booking Terms & Conditions',
    description:
      'Customer obligations covering traveler identity accuracy, passport/visa compliance, check-in norms, and vehicle usage.',
    sections: [
      {
        id: 'traveler-documents',
        heading: 'Passport, Visa & Identity Accuracy',
        paragraphs: [
          'Guests are responsible for verifying accurate legal names matching government IDs or passports, adequate passport validity (typically minimum 6 months beyond return travel date), and timely visa submission.',
        ],
      },
      {
        id: 'checkin-transport',
        heading: 'Accommodation & PedneCar Transport Conduct',
        paragraphs: [
          'Standard hotel check-in/out timings, statutory photo ID verification at resort reception, and permitted passenger capacity/luggage limits in PedneCar tourist vehicles apply to all bookings.',
        ],
      },
      {
        id: 'pricing-taxes',
        heading: 'Taxes, Exchange Fluctuations & Revisions',
        paragraphs: [
          'Confirmed invoices incorporate applicable GST (India GSTIN: 27AAKCK6182G1Z7) or UAE statutory levies prevailing at billing. Sudden regulatory tax changes, airline fuel surcharges, or currency shifts prior to full ticketing may be reflected before final issuance.',
        ],
      },
    ],
  },
  'franchise-terms': {
    title: 'Franchise Terms & Disclosures',
    description:
      'Pre-enquiry disclosures governing KonkanArabia hospitality, Suvarna’s Konkan Swad, and Mumbai to Malabar Food Express franchise evaluations.',
    sections: [
      {
        id: 'non-binding-enquiry',
        heading: 'Enquiries Do Not Constitute Franchise Grants',
        paragraphs: [
          'Submitting an online franchise form, downloading marketing materials, or attending initial discovery discussions does not create a franchise agreement, exclusivity, or territorial reservation.',
        ],
      },
      {
        id: 'financial-representations',
        heading: 'No Unverified Financial Guarantees',
        paragraphs: [
          'Franchise formats across QSR, dine-in, or hospitality units depend on real-estate location, lease terms, municipal food/hospitality licenses, staffing, and operator execution. KonkanArabia issues zero guaranteed profit or ROI assurances online; any commercial benchmarks are evaluated strictly within formal Franchise Disclosure & definitive agreements.',
        ],
      },
      {
        id: 'brand-ip',
        heading: 'Trademark & Concept Protection',
        paragraphs: [
          'KonkanArabia®, PedneCar, Mumbai to Malabar Food Express, Suvarna’s Konkan Swad, and related marks remain exclusive corporate assets usable only under executed written license agreements.',
        ],
      },
    ],
  },
  'data-protection': {
    title: 'Data Protection Information',
    description:
      'Technical, organizational, and access-control measures protecting personal data across public forms and authenticated portals.',
    sections: [
      {
        id: 'security-controls',
        heading: 'Application & Storage Safeguards',
        paragraphs: [
          'KonkanArabia applies layered application security controls across public and administrative endpoints:',
        ],
        bullets: [
          'Input Validation & HTML Sanitization: Strict schema enforcement (Zod) and rich-text sanitization against injection payloads.',
          'Authentication & Revocation: Scrypt salted credential hashing, HMAC-signed HTTP-only session cookies, database-backed revocable sessions, and failed-login throttling.',
          'Upload Restrictions & Logging: Strict MIME type, extension, and size validation for document uploads alongside administrative audit trails.',
        ],
      },
      {
        id: 'no-excess-collection',
        heading: 'Data Minimization & Role Isolation',
        paragraphs: [
          'Customers, employees, managers, HR personnel, partners, and system administrators are strictly partitioned via role-based access control (RBAC) so sensitive personnel, payroll, passport, or financial files are never exposed to unauthorized roles.',
        ],
      },
      {
        id: 'incident-grievance',
        heading: 'Security Reporting & Data Requests',
        paragraphs: [
          `Suspected unauthorized account access or formal data protection enquiries should be directed promptly to ${EMAIL} or our Navi Mumbai Corporate HQ (${HQ}).`,
        ],
      },
    ],
  },
};
