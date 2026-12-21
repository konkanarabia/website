import {
  COMPANY_INFO,
  FAQ_ENTRIES,
  FINANCE_GOVERNANCE,
  OFFICE_LOCATIONS,
  STATUTORY_REGISTRATIONS,
} from '@/lib/corporate-data';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

export type SiteContentKey =
  | 'heroSlides'
  | 'faqs'
  | 'offices'
  | 'socials'
  | 'financeGovernance'
  | 'statutoryRegistrations'
  | 'partners'
  | 'legalPolicies'
  | 'aboutContent';

export interface HeroSlideData {
  id: number;
  location: string;
  title: string;
  subtitle: string;
  image: string;
  cta: string;
  link: string;
  badge: string;
  priority: boolean;
  isBanner?: boolean;
  objectPosition?: string;
}

export interface FaqItemData {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface OfficeLocationData {
  id: string;
  region: string;
  title: string;
  designation: string;
  address: string;
  phones: string[];
  email: string;
  hours: string;
  mapUrl?: string;
}

export interface CompanySocialsData {
  facebook: string;
  instagram: string;
  youtube: string;
  linkedin: string;
  google: string;
}

export interface FinanceGovernanceData {
  auditors: {
    firmName: string;
    location: string;
    roles: string;
    logo: string;
    logoAlt: string;
    summary: string;
  };
  bankers: {
    name: string;
    regions: string;
    logo: string;
    logoAlt: string;
    summary: string;
  };
}

export interface StatutoryRegData {
  label: string;
  value: string;
  authority: string;
  note?: string;
  documentUrl?: string;
  pdfUrl?: string;
}

export interface PartnerItemData {
  name: string;
  logo: string;
}

export interface PartnerGroupsData {
  hotels: PartnerItemData[];
  airlines: PartnerItemData[];
  booking: PartnerItemData[];
  tour: PartnerItemData[];
}

export interface LegalSectionData {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalPolicyDocData {
  title: string;
  description: string;
  sections: LegalSectionData[];
}

export type LegalPoliciesMap = Record<string, LegalPolicyDocData>;

export interface AboutPageContentData {
  heroTitle: string;
  heroQuote: string;
  storyIntro: string;
  konkanTitle: string;
  konkanDescription: string;
  arabianTitle: string;
  arabianDescription: string;
  closingNote: string;
  visionLabel: string;
  visionHeadline: string;
  visionDescription: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlideData[] = [
  {
    id: 1,
    location: 'Konkan & Arabia',
    title: 'Welcome to KonkanArabia Hospitality Group',
    subtitle: 'Hospitality is our Passion & Culture — Hotels · Food & Beverages · Holidays · Events',
    image: '/hero/hero-konkanarabia-welcome.webp',
    cta: 'Explore Packages',
    link: '/destinations',
    badge: 'One Brand · Many Experiences',
    priority: true,
    isBanner: true,
  },
  {
    id: 2,
    location: 'Dubai, UAE',
    title: 'Experience the Peak of Luxury',
    subtitle: 'Burj Khalifa · Desert Safaris · World-Class Shopping',
    image: '/hero/hero-dubai.webp?v=4',
    cta: 'Explore Dubai Tours',
    link: '/destinations',
    badge: 'Signature International Experience',
    priority: false,
  },
  {
    id: 3,
    location: 'Europe',
    title: 'Discover Bespoke European Journeys',
    subtitle: 'Spain · France · Italy · Switzerland · Curated Luxury Itineraries',
    image: '/hero/hero-europe.webp',
    cta: 'Explore Europe JV',
    link: '/europe-joint-venture',
    badge: 'KonkanArabia × Travel Studio',
    priority: false,
    objectPosition: 'object-[center_45%]',
  },
  {
    id: 4,
    location: 'Vietnam',
    title: 'Timeless Beauty of Vietnam',
    subtitle: 'Ha Long Bay · Hoi An · Mekong Delta',
    image: '/hero/hero-vietnam.webp?v=4',
    cta: 'Discover Vietnam',
    link: '/destinations',
    badge: 'Trending Exotic Getaway',
    priority: false,
  },
  {
    id: 5,
    location: 'Konkan Coast, India',
    title: 'Serene Beauty of the Konkan Coast',
    subtitle: 'Misty Sahyadris · Historic Sea Forts · Untouched Coastal Charm',
    image: '/destinations/domestic/Konkan.webp',
    cta: 'Explore Konkan Tours',
    link: '/destinations',
    badge: 'Our Coastal Heritage',
    priority: false,
  },
  {
    id: 6,
    location: 'Goa, India',
    title: 'Coastal Journeys with PedneCar',
    subtitle: '24/7 MOPA & Dabolim Transfers · Toyota Rumion 7-Seaters · Verified Chauffeurs',
    image: '/vehicles/pednecar-hero-banner.jpg',
    cta: 'Book PedneCar Taxi',
    link: '/pednecar',
    badge: 'Signature Goa Tourist Fleet',
    priority: false,
    objectPosition: 'object-[center_80%]',
  },
  {
    id: 7,
    location: 'Goa Beaches, India',
    title: 'Sun-Kissed Shores of Goa',
    subtitle: 'Palm-Lined Coves · Boutique Beach Huts · Unforgettable Sunsets',
    image: '/destinations/domestic/Goa.webp',
    cta: 'Explore Goa Packages',
    link: '/destinations',
    badge: 'Coastal Paradise',
    priority: false,
  },
  {
    id: 8,
    location: 'Konkan Hospitality',
    title: 'Luxury Stays in Red Laterite',
    subtitle: 'Beachfront Villas · Poolside Retreats · Authentic Konkan Hospitality',
    image: '/hero/hero-konkan-resort.webp',
    cta: 'Explore Luxury Stays',
    link: '/hospitality',
    badge: 'KonkanArabia Resorts',
    priority: false,
    objectPosition: 'object-[center_60%]',
  },
  {
    id: 9,
    location: 'Mumbai to Malabar',
    title: 'Authentic Flavors of Konkan',
    subtitle: 'Mumbai to Malabar Food Express · Coastal Gastronomy · Franchise Models',
    image: '/hero/hero-coastal-dining.webp',
    cta: 'View Dining & Franchise',
    link: '/franchise',
    badge: 'Food, Dining & Franchise',
    priority: false,
    objectPosition: 'object-[center_65%]',
  },
  {
    id: 10,
    location: 'Delhi & Agra, India',
    title: 'A Monument to Eternal Love',
    subtitle: 'Taj Mahal · Red Fort · Qutub Minar · Fatehpur Sikri',
    image: '/hero/hero-delhi-agra.webp?v=4',
    cta: 'Explore Delhi & Agra',
    link: '/destinations',
    badge: 'Golden Triangle Heritage',
    priority: false,
  },
  {
    id: 11,
    location: 'Rajasthan, India',
    title: 'The Land of Maharajas',
    subtitle: 'Amer Fort · Jaisalmer · City Palace · Thar Desert',
    image: '/hero/hero-rajasthan.webp?v=4',
    cta: 'Explore Rajasthan',
    link: '/destinations',
    badge: 'Royal Palaces & Forts',
    priority: false,
  },
  {
    id: 12,
    location: 'Kashmir, India',
    title: 'Paradise on Earth',
    subtitle: 'Dal Lake Houseboats · Gulmarg Meadows · Snow-Capped Peaks',
    image: '/destinations/domestic/Kashmir.webp',
    cta: 'Explore Kashmir',
    link: '/destinations',
    badge: 'Himalayan Escapes',
    priority: false,
  },
  {
    id: 13,
    location: 'Bangalore & Mysore, India',
    title: 'Royal Heritage of the South',
    subtitle: 'Mysore Palace · Brindavan Gardens · Coorg Coffee Estates',
    image: '/hero/hero-mysore.webp?v=4',
    cta: 'Discover South India',
    link: '/destinations',
    badge: 'Coffee Hills & Heritage',
    priority: false,
  },
  {
    id: 14,
    location: 'Kerala, India',
    title: "God's Own Country",
    subtitle: 'Alleppey Backwaters · Munnar Tea Gardens · Kovalam Beach',
    image: '/hero/hero-kerala.webp?v=4',
    cta: 'Explore Kerala',
    link: '/destinations',
    badge: 'Backwaters & Green Hills',
    priority: false,
  },
];

export const DEFAULT_FAQS: FaqItemData[] = FAQ_ENTRIES.map((item) => ({ ...item }));

export const DEFAULT_OFFICES: OfficeLocationData[] = OFFICE_LOCATIONS.map((o) => ({
  id: o.id,
  region: o.region,
  title: o.title,
  designation: o.designation,
  address: o.address,
  phones: [...o.phones],
  email: o.email,
  hours: o.hours,
  mapUrl: 'mapUrl' in o ? o.mapUrl : undefined,
}));

export const DEFAULT_SOCIALS: CompanySocialsData = { ...COMPANY_INFO.socials };

export const DEFAULT_FINANCE_GOVERNANCE: FinanceGovernanceData = {
  auditors: { ...FINANCE_GOVERNANCE.auditors },
  bankers: { ...FINANCE_GOVERNANCE.bankers },
};

export const DEFAULT_STATUTORY_REGS: StatutoryRegData[] = STATUTORY_REGISTRATIONS.map((r) => ({
  label: r.label,
  value: r.value,
  authority: r.authority,
  note: 'note' in r ? r.note : undefined,
  documentUrl: 'documentUrl' in r ? r.documentUrl : undefined,
  pdfUrl: 'pdfUrl' in r ? r.pdfUrl : undefined,
}));

export function getDefaultPartners(): PartnerGroupsData {
  const token = process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN || '';
  const logoDev = (domain: string) => `https://img.logo.dev/${domain}?token=${token}&format=webp`;
  return {
    hotels: [
      { name: 'Hyatt Group', logo: logoDev('hyatt.com') },
      { name: 'Park Regis', logo: logoDev('parkregishotels.com') },
      { name: 'Hilton', logo: logoDev('hilton.com') },
      { name: 'Radisson', logo: logoDev('radisson.com') },
      { name: 'Crowne Plaza', logo: logoDev('crowneplaza.com') },
      { name: 'Grand Excelsior', logo: logoDev('gehotels.com') },
      { name: 'Arabian Courtyard', logo: logoDev('arabiancourtyard.com') },
      { name: 'Knight Castle Hotel', logo: logoDev('knightcastlehotel.com') },
      { name: 'City Max', logo: logoDev('citymaxhotels.com') },
    ],
    airlines: [
      { name: 'IndiGo', logo: logoDev('goindigo.in') },
      { name: 'Air India', logo: '/partners/air-india.svg' },
      { name: 'Air Arabia', logo: logoDev('airarabia.com') },
      { name: 'flydubai', logo: logoDev('flydubai.com') },
      { name: 'Emirates Airlines', logo: logoDev('emirates.com') },
      { name: 'Fly91', logo: logoDev('fly91.in') },
    ],
    tour: [
      { name: 'Akbar Travels', logo: logoDev('akbartravels.com') },
      { name: 'Rayna Tours', logo: logoDev('raynatours.com') },
      { name: 'IRCTC', logo: logoDev('irctc.co.in') },
    ],
    booking: [
      { name: 'Booking.com', logo: logoDev('booking.com') },
      { name: 'Agoda', logo: logoDev('agoda.com') },
      { name: 'MakeMyTrip', logo: '/partners/makemytrip.svg' },
      { name: 'Goibibo', logo: logoDev('goibibo.com') },
      { name: 'Expedia', logo: logoDev('expedia.com') },
      { name: 'Trip.com', logo: logoDev('trip.com') },
      { name: 'Airbnb', logo: logoDev('airbnb.com') },
    ],
  };
}

export const DEFAULT_LEGAL_POLICIES: LegalPoliciesMap = JSON.parse(
  JSON.stringify(LEGAL_PAGE_CONTENT),
);

export const DEFAULT_ABOUT_CONTENT: AboutPageContentData = {
  heroTitle: 'Our Story',
  heroQuote: '"A journey between two unique regions, connecting nations through hospitality."',
  storyIntro:
    'KonkanArabia Hospitality & Holiday Mgmt. Pvt. Ltd. was born from a simple yet powerful idea: to bridge two unique worlds.',
  konkanTitle: 'The Konkan Essence',
  konkanDescription:
    'India’s untouched coastline—rich with coconut groves, turquoise waters, Malvani spices, and a tradition of heartfelt warmth.',
  arabianTitle: 'The Arabian Spirit',
  arabianDescription:
    'The visionary ambition of Dubai and the UAE—known for refined luxury, world-class service, and the royal art of welcoming the world.',
  closingNote:
    'Beyond service, we offer a responsibility. We bring the authenticity of Konkan together with the global mindset of Dubai to create something truly exceptional.',
  visionLabel: 'The Vision',
  visionHeadline: 'Positioning Konkan on the world stage',
  visionDescription:
    'Our goal is to transform the Konkan coast into a globally admired destination, powered by the operational excellence and international outlook of Dubai.',
};

export function getDefaultSiteContentByKey(key: SiteContentKey): unknown {
  switch (key) {
    case 'heroSlides':
      return DEFAULT_HERO_SLIDES;
    case 'faqs':
      return DEFAULT_FAQS;
    case 'offices':
      return DEFAULT_OFFICES;
    case 'socials':
      return DEFAULT_SOCIALS;
    case 'financeGovernance':
      return DEFAULT_FINANCE_GOVERNANCE;
    case 'statutoryRegistrations':
      return DEFAULT_STATUTORY_REGS;
    case 'partners':
      return getDefaultPartners();
    case 'legalPolicies':
      return DEFAULT_LEGAL_POLICIES;
    case 'aboutContent':
      return DEFAULT_ABOUT_CONTENT;
  }
}
