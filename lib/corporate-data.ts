import {
  KONKAN_SWAD_AVAILABILITY_NOTES,
  KONKAN_SWAD_BANNER_IMAGE,
  KONKAN_SWAD_DETAILS_HTML,
  KONKAN_SWAD_IMAGES,
  KONKAN_SWAD_PRICING_SUMMARY,
  KONKAN_SWAD_WHY_CHOOSE_US,
} from '@/lib/konkan-swad-data';

/**
 * Single verified source of truth for KonkanArabia Hospitality Group statutory records,
 * offices, verified brand properties, press resources, gallery photography, and legal notices.
 *
 * STRICT CONTENT INTEGRITY: Only verified repository data is marked as official.
 * Items requiring company confirmation or legal counsel review are explicitly flagged.
 */

export const FINANCE_GOVERNANCE = {
  auditors: {
    firmName: 'CA Jayanti R. Kulkarni & Company',
    location: 'Kudal, Sindhudurg, Maharashtra, India',
    roles: 'Statutory & Financial Auditors, Corporate Affairs & Company Secretary',
    logo: '/logo/ca-india-logo.webp',
    logoAlt: 'CA India — Chartered Accountants',
    summary:
      'CA Jayanti R. Kulkarni & Company (Kudal, Sindhudurg, Maharashtra, India) — Statutory & Financial Auditors, Corporate Affairs, Company Secretary compliance, GST governance, and ROC filings.',
  },
  bankers: {
    name: 'State Bank of India',
    regions: 'Maharashtra & Goa',
    logo: '/logo/sbi-logo.webp',
    logoAlt: 'State Bank of India (SBI)',
    summary:
      'Our Bankers: State Bank of India (Maharashtra & Goa) — Official corporate banking partner supporting NEFT/RTGS settlements, B2B travel accounts, and domestic/international remittances.',
  },
} as const;

export const KONKAN_SWAD_RESTAURANT = {
  id: 1,
  name: 'Konkan Swad — The Taste Of Konkan',
  description: 'Authentic Malvani & Goan Sea Food Speciality Restaurant at La Casa Royale',
  image: KONKAN_SWAD_IMAGES[0],
  bannerImage: KONKAN_SWAD_BANNER_IMAGE,
  images: [...KONKAN_SWAD_IMAGES],
  location: 'At La Casa Royale • Devbag Sangam Beach, Malvan',
  address: 'At La Casa Royale, Devbag Sangam Beach, Devbag, Malvan, Sindhudurg, Maharashtra 416606',
  mapUrl: 'https://share.google/GuWIMvtAp2beGkQ2M',
  badge: 'Signature Dining',
  details: KONKAN_SWAD_DETAILS_HTML,
  features: [
    'Authentic Malvani & Goan Seafood',
    'Surmai, Pomfret, Crab & Prawns Thalis',
    'Fresh Sol Kadhi & Traditional Spices',
    'Breakfast, Lunch & Dinner',
    'Drinks & Fine Dining',
    'North Indian Veg & Non-Veg',
    'Homemade Coastal Takeaways',
    'Family & Group Dining at La Casa Royale',
  ],
  pricing: KONKAN_SWAD_PRICING_SUMMARY.map((item) => ({ ...item })),
  whyChooseUs: KONKAN_SWAD_WHY_CHOOSE_US.map((item) => ({ ...item })),
  availabilityNotes: KONKAN_SWAD_AVAILABILITY_NOTES,
} as const;

export const SITE_BASE_URL = 'https://konkanarabiahospitalitygroup.com';

export const COMPANY_INFO = {
  brandName: 'KonkanArabia Hospitality & Holiday Group',
  legalName: 'KonkanArabia Hospitality & Holiday Management Private Limited',
  slogan: 'Hospitality is our passion & culture',
  tagline: 'Discover the world with us',
  website: SITE_BASE_URL,
  emails: {
    primary: 'bookings@konkanarabiahospitalitygroup.com',
    secondary: 'konkanarabiatourism@gmail.com',
  },
  phones: {
    indiaPrimary: '+91-9370528517',
    indiaSecondary: '+91-9326380922',
    pednecarGoa: '+91 86258 07465',
    uaePrimary: '+971-555995260',
    uaeSecondary: '+971 55 733 7618',
  },
  socials: {
    facebook: 'https://www.facebook.com/konkanarabiahospitalitygroup',
    instagram: 'https://www.instagram.com/konkanarabiaholidays',
    youtube: 'https://www.youtube.com/@KonkanArabiaholiday',
    linkedin: 'https://www.linkedin.com/in/konkanarabia-group-intl-3480493a7/',
    google: 'https://share.google/a8ijJqcOW7aHD0F4I',
  },
} as const;

export const STATUTORY_REGISTRATIONS = [
  {
    label: 'Corporate Identification Number (CIN)',
    value: 'U55101PN2023PTC225460',
    authority: 'Ministry of Corporate Affairs, Government of India',
    documentUrl: '/certificates/certificate-of-incorporation.webp',
  },
  {
    label: 'Permanent Account Number (PAN)',
    value: 'AAKCK6182G',
    authority: 'Income Tax Department, Government of India',
  },
  {
    label: 'Tax Deduction Account Number (TAN)',
    value: 'KLPK03907B',
    authority: 'Income Tax Department, Government of India',
  },
  {
    label: 'GSTIN',
    value: '27AAKCK6182G1Z7',
    authority: 'Goods & Services Tax Network (Maharashtra)',
  },
  {
    label: 'MSME / Udyam Registration',
    value: 'UDYAM-MH-31-0026392',
    authority: 'Ministry of MSME, Government of India',
    documentUrl: '/certificates/udyam-registration.pdf',
  },
  {
    label: 'Maharashtra Tourism Registration',
    value: 'Reg 21005',
    authority: 'Directorate of Tourism, Government of Maharashtra',
    documentUrl: '/certificates/maharashtra-tourism-registration.webp',
    pdfUrl: '/certificates/mtdc-registration.pdf',
  },
  {
    label: 'Goa Travel Agent Registration',
    value: 'TRAN011678',
    authority: 'Department of Tourism, Government of Goa',
    note: 'Registered Tour Operator / Excursion Agent Certificate No. TRAN011678 (North Goa).',
    documentUrl: '/certificates/goa-tourism-registration.webp',
  },
  {
    label: 'Ministry of Tourism NIDHI Pledge',
    value: 'EGA000031',
    authority: 'Ministry of Tourism, Government of India',
    documentUrl: '/certificates/nidhi-pledge.webp',
  },
  {
    label: 'GeM Portal Status',
    value: 'Active Seller',
    authority: 'Government e-Marketplace (India)',
  },
] as const;

export const OFFICE_LOCATIONS = [
  {
    id: 'vashi-hq',
    region: 'India — Corporate Headquarters',
    title: 'KonkanArabia Hospitality & Holiday Mgmt. Pvt. Ltd.',
    designation: 'Corporate Headquarters (Navi Mumbai)',
    address:
      'Office No: S-144, 2nd Floor, Haware Fantasia Business Park, Sector 30A, Behind Inorbit Mall, Near Railway Station, Vashi, Navi Mumbai 400703',
    phones: ['+91-9370528517', '+91-9326380922'],
    email: 'bookings@konkanarabiahospitalitygroup.com',
    hours: 'Mon – Sat: 10:00 AM – 7:00 PM IST',
    mapUrl:
      'https://www.google.com/maps/place/KonkanArabia+Hospitality+%26+Holidays+Management+Group,Mumbai/@19.0660381,73.0028629,17z',
  },
  {
    id: 'malvan-reg',
    region: 'India — Registered Office (Konkan Coast)',
    title: 'KonkanArabia Hospitality & Holiday Mgmt. Pvt. Ltd.',
    designation: 'Registered Office (Malvan, Sindhudurg)',
    address: '1272-B, Hotel Malvan Kinara Building Area, Malvan, Sindhudurg, Maharashtra 416606',
    phones: ['+91-9370528517'],
    email: 'bookings@konkanarabiahospitalitygroup.com',
    hours: 'By appointment / Regional hospitality coordination',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Hotel+Malvan+Kinara+Malvan+Sindhudurg+Maharashtra+416606',
  },
  {
    id: 'goa-pednecar',
    region: 'India — Goa Fleet Division',
    title: 'PedneCar Tourist Vehicle Service',
    designation: 'Goa Head Office & Fleet Booking Desk (Est. 2010)',
    address: 'Flat No. 203, Magic Marvel, Peddem, Mapusa, Goa 403507',
    phones: ['+91 86258 07465', '+91-9326380922'],
    email: 'bookings@konkanarabiahospitalitygroup.com',
    hours: '24/7 Dispatch & Airport Transfer Operations (MOPA & Dabolim)',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Magic+Marvel+Peddem+Mapusa+Goa+403507',
  },
  {
    id: 'dubai-uae',
    region: 'United Arab Emirates — Middle East Desk',
    title: 'KonkanArabia Tourism LLC',
    designation: 'Dubai Operations Desk',
    address: '507, Binshama 2, Al Barsha 1, Opp. Armada Residence, Dubai, UAE',
    phones: ['+971-555995260', '+971 55 733 7618'],
    email: 'konkanarabiatourism@gmail.com',
    hours: 'Sun – Fri / UAE Business Hours (GST)',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Binshama+2+Al+Barsha+1+Dubai+UAE',
  },
  {
    id: 'europe-jv',
    region: 'Europe & Strategic Alliance Desk',
    title: 'KonkanArabia Holidays × Travel Studio by Eva Pérez',
    designation: 'European Joint Venture Coordination',
    address: 'Madrid (Spain) & Warsaw (Poland) Inbound / Outbound Partner Corridor',
    phones: ['+91-9370528517', '+971-555995260'],
    email: 'bookings@konkanarabiahospitalitygroup.com',
    hours: 'Coordinated via Corporate HQ & Partner Desk',
  },
] as const;

export const LEGAL_POLICIES = [
  {
    slug: 'privacy-policy',
    title: 'Privacy, Cookies & Data Protection',
    shortLabel: 'Privacy Policy',
    description:
      'How KonkanArabia collects, secures, and manages personal data, session cookies, and preference controls across our digital platforms.',
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    shortLabel: 'Terms & Conditions',
    description:
      'Website usage rules, booking obligations, franchise disclosures, travel disclaimers, and governing terms across KonkanArabia services.',
  },
  {
    slug: 'refund-policy',
    title: 'Cancellation & Refund Policy',
    shortLabel: 'Cancellation & Refunds',
    description:
      'Written cancellation procedures, third-party supplier rules, refund eligibility criteria, and settlement timelines.',
  },
] as const;

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: 'Hospitality' | 'Holidays' | 'PedneCar Fleet' | 'Food & Franchise' | 'Global Alliances';
  location: string;
  caption: string;
}

export const VERIFIED_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'suvarnkonkan-palace',
    src: '/resort_suvarnkonkan_palace.jpg',
    title: 'Resort SuvarnKonkan Palace (2027 Flagship)',
    category: 'Hospitality',
    location: 'Konkan Coast, Maharashtra',
    caption: 'Upcoming flagship coastal luxury resort scheduled for 2027.',
  },
  {
    id: 'la-casa-pool',
    src: '/hospitality/la-casa-royale/aerial-twilight-pool.webp',
    title: 'La Casa Royale — Twilight Poolside',
    category: 'Hospitality',
    location: 'Goa',
    caption: 'Evening aerial view of La Casa Royale courtyard and swimming pool.',
  },
  {
    id: 'la-casa-courtyard',
    src: '/hospitality/la-casa-royale/courtyard-pool-cottages.webp',
    title: 'La Casa Royale — Cottages & Lawns',
    category: 'Hospitality',
    location: 'Goa',
    caption: 'Tropical pool cottages and landscaped resort grounds.',
  },
  {
    id: 'la-casa-suite',
    src: '/hospitality/la-casa-royale/deluxe-king-room.webp',
    title: 'Deluxe King Accommodation',
    category: 'Hospitality',
    location: 'Goa',
    caption: 'Spacious well-appointed guest suite designed for couples and families.',
  },
  {
    id: 'siddhivinayak-devbag',
    src: '/services/siddhivinayak-resort.webp',
    title: 'Siddhivinayak Beach Resort',
    category: 'Hospitality',
    location: 'Devbag, Malvan',
    caption: 'Beachfront Malvan escape near Tarkarli and Devbag confluence.',
  },
  {
    id: 'konkan-coast',
    src: '/destinations/domestic/Konkan.webp',
    title: 'Konkan Serenity',
    category: 'Holidays',
    location: 'Maharashtra',
    caption: 'Pristine coastlines, sea forts, and heritage Malvani culture.',
  },
  {
    id: 'dubai-skyline',
    src: '/destinations/international/Dubai-1.webp',
    title: 'Dubai Luxury Experiences',
    category: 'Holidays',
    location: 'Dubai, UAE',
    caption: 'Managed UAE itineraries supported by KonkanArabia Tourism LLC.',
  },
  {
    id: 'kerala-backwaters',
    src: '/destinations/domestic/Kerala.webp',
    title: 'Kerala Backwater Retreats',
    category: 'Holidays',
    location: 'Kerala, India',
    caption: 'Curated houseboats, hill stations, and southern heritage trails.',
  },
  {
    id: 'vietnam-escape',
    src: '/destinations/international/Vietnam.webp',
    title: 'Vietnam Cultural Discovery',
    category: 'Holidays',
    location: 'Vietnam',
    caption: 'Boutique Southeast Asia group and customized journeys.',
  },
  {
    id: 'pednecar-rumion',
    src: '/vehicles/pednecar-toyota-rumion.jpg',
    title: 'PedneCar Toyota Rumion Fleet',
    category: 'PedneCar Fleet',
    location: 'Mapusa, Goa',
    caption: 'Chauffeur-driven 7-seater MUVs for Goa sightseeing and MOPA/Dabolim transfers.',
  },
  {
    id: 'pednecar-tempo-traveler',
    src: '/vehicles/pednecar-tempo-traveler.webp',
    title: 'PedneCar Luxury Tempo Traveler',
    category: 'PedneCar Fleet',
    location: 'Goa & Outstation',
    caption: 'High-roof 12, 17, and 26 seater tourist coaches for groups, weddings, and coastal tours.',
  },
  {
    id: 'pednecar-banner',
    src: '/vehicles/pednecar-hero-banner.jpg',
    title: 'PedneCar Tourist Taxi Division',
    category: 'PedneCar Fleet',
    location: 'Goa',
    caption: 'Licensed yellow-plate tourist transport serving Goa since 2010.',
  },
  {
    id: 'mumbai-malabar-express',
    src: '/services/franchise/mumbai-to-malabar-food-express-journey-t.webp',
    title: 'Mumbai to Malabar Food Express',
    category: 'Food & Franchise',
    location: 'West Coast Corridor',
    caption: 'Signature coastal gastronomy brand inspired by the Mumbai–Malabar route.',
  },
  {
    id: 'konkan-swad-banner',
    src: '/restaurants/konkan-swad/konkan-swad-banner.webp',
    title: 'Konkan Swad — Malvani & Goan Seafood Restaurant',
    category: 'Food & Franchise',
    location: 'La Casa Royale, Devbag Sangam Beach',
    caption: 'Signature Malvani & Goan seafood speciality restaurant managed by KonkanArabia Hospitality Group.',
  },
  {
    id: 'konkan-swad-special-thali',
    src: '/restaurants/konkan-swad/special-fish-thali.webp',
    title: 'Konkan Swad Special Fish Thali',
    category: 'Food & Franchise',
    location: 'Devbag Sangam Beach, Malvan',
    caption: 'Crispy coastal fried fish paired with prawns curry, fish curry, rice, chapatis, chutney, and Sol Kadhi.',
  },
  {
    id: 'konkan-swad-surmai-fry',
    src: '/restaurants/konkan-swad/surmai-kingfish-fry.webp',
    title: 'King Fish (Surmai) Rawa Fry',
    category: 'Food & Franchise',
    location: 'Devbag Sangam Beach, Malvan',
    caption: 'Fresh Surmai steaks coated in spiced semolina and served on banana leaf with coastal chutney.',
  },
  {
    id: 'konkan-swad-prawns-curry',
    src: '/restaurants/konkan-swad/prawns-curry.webp',
    title: 'Malvani Prawns Curry & Steamed Rice',
    category: 'Food & Franchise',
    location: 'Devbag Sangam Beach, Malvan',
    caption: 'Rich coconut-spiced prawns curry served alongside steaming rice and chilled Sol Kadhi.',
  },
  {
    id: 'konkan-swad-crab-xacuti',
    src: '/restaurants/konkan-swad/crab-xacuti.webp',
    title: 'Crab Xacuti / Masala',
    category: 'Food & Franchise',
    location: 'Devbag Sangam Beach, Malvan',
    caption: 'Coastal crab simmered in aromatic Malvani & Goan spices with green chutney and Sol Kadhi.',
  },
  {
    id: 'konkan-swad-coastal-feast',
    src: '/restaurants/konkan-swad/coastal-seafood-feast.webp',
    title: 'Evening Seafood Spread & Dining',
    category: 'Food & Franchise',
    location: 'Devbag Sangam Beach, Malvan',
    caption: 'Fresh seafood platters, curries, and refreshing beverages in a warm coastal evening atmosphere.',
  },
  {
    id: 'sindhudurg-cuisine',
    src: '/services/franchise/sindhudurg-food.webp',
    title: 'Authentic Malvani & Coastal Cuisine',
    category: 'Food & Franchise',
    location: 'Sindhudurg / Konkan',
    caption: "Culinary craft across Suvarna's Konkan Swad and express outlets.",
  },
  {
    id: 'europe-jv-banner',
    src: '/partners/europe-jv-hero.webp',
    title: 'India–Europe Strategic Alliance',
    category: 'Global Alliances',
    location: 'Madrid • Warsaw • Mumbai • Dubai',
    caption: 'Cross-border outbound & inbound travel operations with Eva Pérez.',
  },
];

export interface NewsItem {
  id: string;
  date: string;
  category: 'Hospitality' | 'International' | 'Culinary' | 'Corporate';
  title: string;
  summary: string;
  image: string;
  href: string;
}

export const VERIFIED_NEWS_UPDATES: NewsItem[] = [
  {
    id: 'suvarnkonkan-palace-2027',
    date: 'Upcoming 2027',
    category: 'Hospitality',
    title: 'Resort SuvarnKonkan Palace Flagship Coastal Project Announced',
    summary:
      'KonkanArabia Hospitality Group unveils plans for Resort SuvarnKonkan Palace—a signature luxury coastal destination targeted for 2027, bringing refined Arabian-inspired hospitality standards to the Konkan coastline.',
    image: '/resort_suvarnkonkan_palace.jpg',
    href: '/hospitality',
  },
  {
    id: 'europe-jv-launch',
    date: 'Active Alliance',
    category: 'International',
    title: 'KonkanArabia Expands European Corridor via Travel Studio by Eva Pérez',
    summary:
      'Connecting Indian and Gulf travelers with curated European hubs in Spain, France, Italy, Switzerland, and Poland while welcoming inbound European guests to Goa and Konkan.',
    image: '/partners/europe-jv-hero.webp',
    href: '/europe-joint-venture',
  },
  {
    id: 'mumbai-malabar-franchise',
    date: 'Expanding Network',
    category: 'Culinary',
    title: 'Mumbai to Malabar Food Express Franchise Program Open for Partners',
    summary:
      'Following coastal dining heritage from CST Mumbai through Sindhudurg, Madgaon, and Mangaluru to Ernakulam, franchise models are open for QSR and fine-dining operators.',
    image: '/services/franchise/the-mumbai-to-malabar-food-express-train.webp',
    href: '/franchise',
  },
  {
    id: 'pednecar-goa-fleet',
    date: 'Goa Operations',
    category: 'Corporate',
    title: 'PedneCar Modernizes Mapusa Fleet Hub with Toyota Rumion MUVs',
    summary:
      'Dedicated airport transfers serving Manohar International Airport (MOPA), Dabolim Airport (GOI), and bespoke North & South Goa sightseeing routes.',
    image: '/vehicles/pednecar-toyota-rumion.jpg',
    href: '/pednecar',
  },
];

export interface FaqEntry {
  id: string;
  category: 'Holidays & Packages' | 'PedneCar & Transport' | 'Hotels & Hospitality' | 'Visas & Travel Docs' | 'Franchise & Partners' | 'Company & Payments';
  question: string;
  answer: string;
}

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'faq-holidays-custom',
    category: 'Holidays & Packages',
    question: 'Do you customize both domestic and international holiday itineraries?',
    answer:
      'Yes. All curated packages—from Konkan, Goa, Kerala, Rajasthan, and Kashmir to Dubai, Europe, Vietnam, Bali, and Maldives—can be tailored around your departure dates, group size, accommodation preferences, and budget via our Enquiry Desk.',
  },
  {
    id: 'faq-holidays-quote',
    category: 'Holidays & Packages',
    question: 'Why do holiday packages show a starting price rather than instant checkout?',
    answer:
      'Airfare, seasonal resort occupancy, and customized sightseeing rates vary daily. Starting prices serve as transparent planning benchmarks; after submitting an enquiry, our travel specialists issue a confirmed itemized quote prior to payment.',
  },
  {
    id: 'faq-pednecar-service',
    category: 'PedneCar & Transport',
    question: 'Which airports and routes does PedneCar cover in Goa?',
    answer:
      'PedneCar (operated from our Mapusa Head Office) provides licensed yellow-plate tourist taxis, Toyota Rumion 7-seater MUVs, and luxury Tempo Travelers across MOPA (North Goa Airport), Dabolim (GOI), North & South Goa sightseeing, and intercity Konkan/Mumbai transfers.',
  },
  {
    id: 'faq-pednecar-booking',
    category: 'PedneCar & Transport',
    question: 'How do I book a PedneCar taxi or check fleet availability?',
    answer:
      'You can submit your pickup/drop details through our Vehicle Rental Enquiry page or contact our 24/7 Goa dispatch desk directly at +91 86258 07465 for immediate chauffeur confirmation.',
  },
  {
    id: 'faq-hospitality-stays',
    category: 'Hotels & Hospitality',
    question: 'Does KonkanArabia manage its own hospitality properties?',
    answer:
      'Yes. Alongside curated partner hotels globally, KonkanArabia manages regional properties such as Siddhivinayak Beach Resort (Devbag) and La Casa Royale (Goa), and is developing Resort SuvarnKonkan Palace (planned 2027).',
  },
  {
    id: 'faq-visa-assistance',
    category: 'Visas & Travel Docs',
    question: 'What visa assistance services does KonkanArabia provide?',
    answer:
      'We provide end-to-end documentation review, application scheduling, and tourist/business visa assistance with strong expertise in UAE / Dubai visas as well as international destinations featured in our Visas division.',
  },
  {
    id: 'faq-franchise-models',
    category: 'Franchise & Partners',
    question: 'How can entrepreneurs apply for a Mumbai to Malabar Food Express or hospitality franchise?',
    answer:
      'Visit our Franchise Opportunities page to explore available formats and submit a franchise enquiry directly to our Business Development team in Navi Mumbai.',
  },
  {
    id: 'faq-company-registration',
    category: 'Company & Payments',
    question: 'Is KonkanArabia Hospitality Group officially registered in India and Dubai?',
    answer:
      'Yes. The Indian corporate entity holds MCA CIN U55101PN2023PTC225460 along with Udyam MSME, Maharashtra Tourism (Reg 21005), Goa Tourism (TRAN011678), and NIDHI certifications, alongside KonkanArabia Tourism LLC operations in Dubai, UAE.',
  },
];
