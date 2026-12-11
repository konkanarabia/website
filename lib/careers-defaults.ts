export interface PublicTeamProfile {
  slug: string;
  name: string;
  designation: string;
  department: string;
  category: 'founder' | 'board' | 'leadership' | 'department-head' | 'team';
  bio: string;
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
 * international alliance partner, and platform engineering profile.
 */
export const VERIFIED_AND_PLACEHOLDER_TEAM: PublicTeamProfile[] = [
  {
    slug: 'sudesh-pednekar',
    name: 'Sudesh Pednekar',
    designation: 'Founder',
    department: 'Founder & Executive Leadership',
    category: 'founder',
    bio: 'Founder of KonkanArabia Hospitality & Holiday Group, leading strategic vision, coastal hospitality partnerships, regional tourism growth, and group ventures across India and Dubai.',
    location: 'Mapusa, Goa & Vashi, Navi Mumbai',
    photoUrl: '/team/sudesh-pednekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 0,
  },
  {
    slug: 'meerabai-mahadev-ankolekar',
    name: 'Meerabai Mahadev Ankolekar',
    designation: 'Director — Board of Directors',
    department: 'Board of Directors',
    category: 'board',
    bio: 'Registered Director of Konkanarabia Hospitality and Holiday Management Private Limited (CIN: U55101PN2023PTC225460, incorporated November 6, 2023 under ROC Pune), providing statutory governance and strategic oversight across coastal hospitality, tourism, and group divisions.',
    qualifications: 'MCA Registered Director (Appointed November 6, 2023)',
    location: 'Malvan, Sindhudurg & Navi Mumbai, India',
    photoUrl: '/team/meerabai-mahadev-ankolekar.webp',
    email: 'bookings@konkanarabiahospitalitygroup.com',
    isPlaceholder: false,
    showInPublicDirectory: true,
    sortOrder: 1,
  },
  {
    slug: 'rutvi-raghob-ankolekar',
    name: 'Rutvi Raghob Ankolekar',
    designation: 'Director — Board of Directors',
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
    designation: 'Full-Stack Software Engineer — Digital Platform & Systems',
    department: 'Technology & Digital Platforms',
    category: 'department-head',
    bio: 'Full-Stack Software Engineer architecting and building KonkanArabia Hospitality Group’s digital platform—spanning multi-division tourism showcases, PedneCar fleet tools, AI concierge and automated enquiry workflows, and customer, employee, partner, and admin portals.',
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
    experienceLevel: '[EDITABLE TEMPLATE] 1–3 Years Experience',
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
    experienceLevel: '[EDITABLE TEMPLATE] Goa Operations Desk',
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
  {
    slug: 'hospitality-operations-internship',
    title: 'Hospitality, Tourism & Business Operations Internship',
    department: 'Hospitality & Management',
    location: 'Navi Mumbai / Goa / Konkan',
    employmentType: 'Internship',
    experienceLevel: '[EDITABLE TEMPLATE] Final-Year Students & Fresh Graduates',
    description:
      'Hands-on hospitality training track spanning guest relations, resort front-office operations, holiday packaging assistance, culinary event support, and digital operations.',
    requirements: [
      'Pursuing or completed degree/diploma in Hotel Management, Tourism, or Business Administration.',
      'Enthusiasm for coastal hospitality and multicultural guest service.',
    ],
    responsibilities: [
      'Assist resort & sales coordinators with guest welcome logistics and itinerary preparation.',
      'Support destination cataloging, franchise documentation, and customer feedback collection.',
    ],
    isInternship: true,
    status: 'open',
    isVerifiedLive: false,
    isTemplate: true,
  },
];
