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
          `Access to enquiry, booking, and applicant data is restricted to authorized staff under role-based controls, salted scrypt authentication, HMAC-signed HTTP-only cookies, schema validation, and audit logging. To request access, correction, or deletion of personal records (subject to statutory tourism and tax retention requirements in India/UAE), write to ${EMAIL} or ${HQ}.`,
        ],
      },
      {
        id: 'cookies-and-preferences',
        heading: 'Session Cookies, Localization & Analytics',
        paragraphs: [
          'Authenticated portal routes use strictly necessary HTTP-only session cookies, while browser storage preserves language and currency preferences. Basic page telemetry and configured Google Analytics (G-K09V6901MT) help monitor site reliability and may be controlled through browser settings.',
        ],
      },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    description:
      'Website usage rules, booking obligations, franchise disclosures, travel disclaimers, and governing law across KonkanArabia Hospitality Group.',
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
        heading: 'Indicative Listings, Booking Terms & Quotes',
        paragraphs: [
          'Destination packages, hospitality listings, PedneCar vehicle categories, multi-currency estimates, visa guidance, and pre-opening project timelines (such as Resort SuvarnKonkan Palace targeted for 2027) represent general planning information. Written Proforma Invoices, Booking Confirmations, valid passports (minimum 6 months beyond travel return), and applicable taxes (GSTIN: 27AAKCK6182G1Z7) govern all confirmed transactions.',
        ],
      },
      {
        id: 'acceptable-use',
        heading: 'Acceptable Website Conduct & Franchise Disclosures',
        paragraphs: ['Users and prospective partners must comply with platform and commercial guidelines:'],
        bullets: [
          'Submitting automated spam enquiries, forged credentials, or unauthorized scraping is strictly prohibited.',
          'Submitting an online franchise form does not constitute a franchise grant or ROI guarantee; commercial rights arise solely from signed written agreements.',
          'KonkanArabia®, PedneCar, Mumbai to Malabar Food Express, Suvarna’s Konkan Swad, and site media remain proprietary corporate intellectual property.',
        ],
      },
      {
        id: 'governing-law',
        heading: 'Governing Law & Jurisdiction',
        paragraphs: [
          'Subject to specific written destination or UAE entity contracts, disputes arising from website usage shall be governed by applicable Indian law and subject to competent courts in Maharashtra, India.',
        ],
      },
    ],
  },
  'refund-policy': {
    title: 'Cancellation & Refund Policy',
    description:
      'Written cancellation notice requirements, third-party supplier conditions, refund eligibility, and settlement workflows.',
    sections: [
      {
        id: 'cancellation-notice',
        heading: 'Written Cancellation Requirement',
        paragraphs: [
          `All requests to cancel or reschedule confirmed holiday packages, hotel stays, PedneCar fleet bookings, or event engagements must be submitted in writing via our official booking email (${EMAIL}) referencing your confirmed booking reference.`,
        ],
      },
      {
        id: 'supplier-penalties',
        heading: 'Third-Party Supplier & Service Rules',
        paragraphs: [
          'Travel and hospitality arrangements involve third-party airlines, hotels, immigration authorities, and transport partners whose policies apply alongside administrative service fees:',
        ],
        bullets: [
          'Airfares & Peak-Season Hotel Inventory: Certain discounted tickets and peak-date coastal/international resort rooms carry strict supplier non-refundable terms communicated at quote confirmation.',
          'PedneCar Vehicle & Airport Transfers: Written cancellation notice should be communicated to the Mapusa Goa Fleet Desk (+91 86258 07465) prior to vehicle dispatch.',
          'Visa Assistance Fees: Government embassy and immigration application charges are non-refundable once filed with authorities.',
        ],
      },
      {
        id: 'refund-eligibility',
        heading: 'Refund Eligibility & Settlement Channels',
        paragraphs: [
          'Approved refunds apply to verified refundable balances after deducting third-party supplier cancellation penalties, non-refundable government/visa charges, and payment gateway processing fees stated on your issued written Proforma Invoice or Booking Confirmation. Refunds are credited to the original remitter account or payment source after supplier credit confirmation. Unused services or no-shows without prior notice are generally non-refundable.',
        ],
      },
    ],
  },
};
