export interface PublicTeamProfile {
  slug: string;
  name: string;
  designation: string;
  department: string;
  category: 'founder' | 'board' | 'leadership' | 'department-head' | 'team';
  bio: string;
  extendedBio?: string[];
  motto?: string;
  qualifications?: string;
  location: string;
  photoUrl: string;
  email?: string;
  linkedinUrl?: string;
  isPlaceholder: boolean;
  showInPublicDirectory: boolean;
  sortOrder: number;
}

export interface PublicJobView {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Internship' | 'Contract';
  experienceLevel: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryRange?: string;
  isInternship: boolean;
  status: 'open' | 'paused' | 'closed' | 'draft';
  isVerifiedLive: boolean;
  isTemplate?: boolean;
  createdAt?: string;
}

/**
 * Verified public corporate leadership, MCA statutory board directors,
 * international alliance partner, and technical and creative leadership profile.
 */
export const VERIFIED_AND_PLACEHOLDER_TEAM: PublicTeamProfile[] = [
  {
    slug: 'sudesh-pednekar',
    name: 'Sudesh Sadanand Pednekar',
    designation: 'Founder & Managing Director',
    department: 'Founder & Executive Leadership',
    category: 'founder',
    bio: 'Dynamic business leader and postgraduate accounting, finance, and audit professional with 30+ years of experience from accounts to management level across multi-sector organizations, specializing in hotels, hospitality, and food & beverage across Goa, Mumbai, and Dubai, UAE.',
    extendedBio: [
      'A dynamic business leader and hospitality entrepreneur with over 30 years of professional, executive, and entrepreneurial experience in Financial Management, Business Administration, Corporate Management, and Strategic Business Development—progressing from accounts to senior management across multiple types of business organizations.',
      'With a postgraduate academic background in Accounting, Finance, Business Management, and Audit Processes, he brings extensive expertise in Marketing, Market Analysis, Business Feasibility Studies, Investment Planning, and Business Expansion, specialized across Hotels, Resorts, Food & Beverage, Restaurants, and the Hospitality & Tourism Industry.',
      'His professional journey spanning Goa and Mumbai, India, and Dubai, United Arab Emirates, has provided deep exposure to diverse markets, international business practices, and multicultural working environments. Currently based in Dubai, he actively leads and manages business development and operational activities across the UAE and India, particularly in Dubai, Goa, and Mumbai.',
      'Driven by entrepreneurial vision and a genuine passion for hospitality, he established KonkanArabia Hospitality Group with the ambition of connecting the rich cultural heritage and tourism potential of the Konkan region with international hospitality opportunities.',
      'A firm believer in "Lead by Example", his vision is to develop KonkanArabia into a professionally managed, diversified, and internationally recognized hospitality and tourism group through strategic partnerships, innovation, sustainable growth, and authentic hospitality experiences.',
    ],
    motto: '"Building Businesses, Creating Opportunities and Connecting Cultures Through Hospitality." — Hospitality is our Passion & Culture.',
    qualifications:
      'Postgraduate Professional in Accounting, Finance, Business Management & Audit Processes · 30+ Years Experience (India & Dubai, UAE)',
    location: 'Dubai, UAE · Goa & Mumbai, India',
    photoUrl: '/team/sudesh-pednekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    linkedinUrl: 'https://www.linkedin.com/in/sudesh-pednekar-14168a1a/',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 0,
  },
  {
    slug: 'meera-pednekar',
    name: 'Meera Pednekar',
    designation: 'CEO & COO',
    department: 'Executive Leadership',
    category: 'board',
    bio: 'Chief Executive Officer and Chief Operating Officer of Konkanarabia Hospitality and Holiday Management Private Limited, providing executive leadership across coastal hospitality, tourism, and group divisions.',
    qualifications: 'MCA Registered Director (Appointed November 6, 2023)',
    location: 'Malvan, Sindhudurg & Navi Mumbai, India',
    photoUrl: '/team/meera-pednekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 1,
  },
  {
    slug: 'rutvi-raghob-ankolekar',
    name: 'Rutvi Raghob Ankolekar',
    designation: 'Director',
    department: 'Board of Directors',
    category: 'board',
    bio: 'Registered Director of Konkanarabia Hospitality and Holiday Management Private Limited (CIN: U55101PN2023PTC225460, incorporated November 6, 2023 under ROC Pune), overseeing corporate administration, regulatory compliance, and multi-division hospitality operations.',
    qualifications: 'MCA Registered Director (Appointed November 6, 2023)',
    location: 'Malvan, Sindhudurg & Navi Mumbai, India',
    photoUrl: '/team/rutvi-raghob-ankolekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 2,
  },
  {
    slug: 'raghob-m-ankolekar',
    name: 'Raghob M. Ankolekar',
    designation: 'Non-Executive Director — Strategic & Management Partner',
    department: 'Board of Directors',
    category: 'board',
    bio: 'Non-Executive Director and Strategic & Management Partner of KonkanArabia Hospitality & Holiday Group, guiding corporate strategy, partner alliances, and multi-division governance.',
    qualifications: 'Non-Executive Director & Strategic Management Partner',
    location: 'Malvan, Sindhudurg & Mumbai, India',
    photoUrl: '/team/raghob-m-ankolekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 3,
  },
  {
    slug: 'eva-perez-europe-jv',
    name: 'Eva Pérez',
    designation: 'Strategic Partner — Travel Studio (Europe Joint Venture)',
    department: 'Corporate & Global Alliances',
    category: 'leadership',
    bio: 'Leads the KonkanArabia Holidays × Travel Studio European corridor spanning Spain, Poland, France, Italy, Switzerland, and cross-regional leisure programs.',
    location: 'Madrid, Spain & Warsaw, Poland',
    photoUrl: '/partners/eva-perez-portrait.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 10,
  },
  {
    slug: 'manthan-ankolekar',
    name: 'Manthan Ankolekar',
    designation: 'Technical & Creative Director',
    department: 'Technology & Creative Direction',
    category: 'department-head',
    bio: 'Leads technical and creative direction for KonkanArabia Hospitality Group’s digital platform and brand experience, spanning multi-division tourism showcases, PedneCar fleet tools, AI concierge and automated enquiry workflows, and customer, employee, partner, and admin portals.',
    qualifications: 'B.E. in Computer Science & Engineering, Sahyadri College of Engineering & Management',
    location: 'Karnataka & Maharashtra, India',
    photoUrl: '/team/manthan-ankolekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    linkedinUrl: 'https://www.linkedin.com/in/manthan-ankolekar',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 15,
  },
];

/**
 * Sample editable role templates shown ONLY when the live MongoDB JobPosting
 * collection is empty or unreachable. Never emitted as Schema.org JobPosting JSON-LD.
 */
export const SAMPLE_CAREER_TEMPLATES: PublicJobView[] = [
  {
    slug: 'holiday-travel-consultant-navi-mumbai',
    title: 'Travel & Holiday Consultant (India & Dubai Desk)',
    department: 'Holidays & Tours',
    location: 'Vashi, Navi Mumbai',
    employmentType: 'Full-Time',
    experienceLevel: '1–3 Years Experience',
    description:
      'Design tailored domestic (Konkan, Goa, Kerala, Rajasthan, Kashmir) and international (UAE, Europe, SE Asia) holiday itineraries, coordinate supplier rates, and manage guest enquiries end to end.',
    requirements: [
      'Prior experience in outbound/domestic tour packaging or travel consulting.',
      'Strong communication skills in English, Hindi, and Marathi (additional languages a plus).',
      'Attention to airline, hotel, and visa documentation timelines.',
    ],
    responsibilities: [
      'Respond to incoming website holiday & group tour enquiries promptly.',
      'Prepare itemized customer quotations and coordinate hotel/DMC confirmations.',
      'Ensure smooth pre-departure briefings and post-trip review follow-ups.',
    ],
    isInternship: false,
    status: 'open',
    isVerifiedLive: false,
    isTemplate: true,
  },
  {
    slug: 'goa-fleet-coordinator-chauffeur-relations',
    title: 'Goa Fleet Coordinator & Licensed Chauffeur Roster',
    department: 'PedneCar Mobility',
    location: 'Mapusa, Goa',
    employmentType: 'Full-Time',
    experienceLevel: 'Goa Operations Desk',
    description:
      'Coordinate yellow-plate tourist taxis, Toyota Rumion MUVs, and MOPA / Dabolim airport pickups while maintaining courteous guest service and vehicle readiness.',
    requirements: [
      'Familiarity with North & South Goa routes, MOPA, and Dabolim airport schedules.',
      'For chauffeur applicants: valid commercial badge/yellow-plate license and clean record.',
    ],
    responsibilities: [
      'Schedule daily airport transfers, sightseeing charters, and intercity Konkan trips.',
      'Verify vehicle cleanliness, fuel logs, and driver briefing prior to guest dispatch.',
    ],
    isInternship: false,
    status: 'open',
    isVerifiedLive: false,
    isTemplate: true,
  },
];

const TEAM_MONOGRAM_SLUGS = new Set([
  'rutvi-raghob-ankolekar',
  'raghob-m-ankolekar',
]);

/** Returns Tailwind image sizing and focal classes for team cards and profile pages. */
export function getTeamPhotoObjectClass(
  member: Pick<PublicTeamProfile, 'slug' | 'photoUrl'>,
): string {
  if (member.photoUrl.includes('KonkanArabia-New-Logo')) {
    return 'object-contain bg-white p-10';
  }
  const isMonogramCard =
    member.photoUrl.startsWith('/team/') &&
    !member.photoUrl.includes('-photo-') &&
    TEAM_MONOGRAM_SLUGS.has(member.slug);
  return isMonogramCard ? 'object-cover object-center' : 'object-cover object-top';
}
