import { upsertHospitality } from './lib/upsert-hospitality.mjs';

const PROJECT_DATA = {
  name: 'Resort SuvarnKonkan Palace',
  badge: 'Upcoming 2027 • 4-Star Eco-Resort',
  description:
    'Upcoming 4-Star Eco-Luxury Flagship Resort in Amboli Ghat Valley — 40 Laterite Eco-Villas, Ayurvedic Wellness Spa & 500-Guest MICE Lawns',
  image: '/resort_suvarnkonkan_palace.jpg',
  images: [
    '/resort_suvarnkonkan_palace.jpg',
    '/amboli_valley_clear.jpg',
    '/hero/hero-konkan-resort.webp',
    '/showcase_food.jpg',
  ],
  location: 'Amboli Ghat Valley, Sawantwadi, Sindhudurg, Maharashtra',
  address: 'Amboli Ghat Valley, Sawantwadi, Sindhudurg, Maharashtra 416510',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=15.9625,73.9978',
  mapEmbedUrl: 'https://www.google.com/maps?q=15.9625,73.9978&z=13&output=embed',
  coordinates: {
    lat: 15.9625,
    lng: 73.9978,
  },
  details: [
    '<h3>Upcoming 4-Star Eco-Luxury Flagship Project (Launching 2027)</h3>',
    '<p><strong>Resort SuvarnKonkan Palace</strong> is KonkanArabia Hospitality Group’s upcoming 4-star eco-luxury resort situated in the scenic Amboli Ghat Valley, Sawantwadi (Sindhudurg, Maharashtra). Perched at the confluence of the Western Ghats and coastal Konkan, the flagship combines authentic Konkan laterite stone architecture with holistic Ayurveda, wellness retreats, and signature regional dining.</p>',
    '<h3>Two-Phase Development &amp; Guest Experiences</h3>',
    '<ul>',
    '<li><strong>Phase 1 (Launching 2027):</strong> 40 valley-facing eco-cottages and plunge-pool villas, sunrise yoga shalas, silent meditation amphitheater, Ayurvedic spa &amp; Panchakarma sanctuary, and <em>Suvarna’s Konkan Swad</em> signature restaurant.</li>',
    '<li><strong>Phase 2 Expansion:</strong> 500+ guest cliffside MICE convention lawn &amp; amphitheater plus curated rainforest eco-tourism trails to Amboli Waterfalls, Kavlesad Valley Point, and Sawantwadi Royal Palace.</li>',
    '<li><strong>Authentic Coastal &amp; Heirloom Dining:</strong> Ocean-to-table Malvani seafood (surmai, pomfret, prawns, crab) alongside traditional vegetarian delicacies including Ukadiche Modak, Sol Kadhi, Kombdi Vade, and Ghavane.</li>',
    '<li><strong>Eco-Conscious Standards &amp; Connectivity:</strong> Zero-plastic pledge, solar water heating, farm composting, and direct connectivity via MOPA Airport (GOX ~65 km), Chipi Airport, and Sawantwadi Railway Station.</li>',
    '</ul>',
  ].join(''),
  features: [
    '40 Valley-View Laterite Eco-Villas (Phase 1)',
    'Yoga Shalas & Silent Meditation Amphitheater',
    'Ayurvedic Spa, Panchakarma & Hydrotherapy',
    "Suvarna's Konkan Swad & Malvani Seafood",
    '500+ Guest MICE & Corporate Retreat Lawns',
    'Guided Amboli Waterfalls & Valley Trails',
    'Zero-Plastic & Solar Eco-Resort Standards',
    'MOPA Airport (~65 km) & Chipi Connectivity',
  ],
  whyChooseUs: [
    {
      iconType: 'Sparkles',
      title: 'Yoga & Ayurvedic Sanctuary',
      description:
        'Open-air sunrise yoga shalas, resident practitioners, Panchakarma detox therapies, and hydrotherapy plunge pools.',
    },
    {
      iconType: 'ShieldCheck',
      title: '4-Star Eco-Luxury Architecture',
      description:
        'Built with authentic Konkan laterite stone in harmony with the Western Ghats mist valley and zero-plastic SOPs.',
    },
    {
      iconType: 'Clock',
      title: 'Phase 1 Launching 2027',
      description:
        '40 eco-cottages opening in Phase 1, followed by a 500-guest MICE convention amphitheater and eco-adventure circuits.',
    },
    {
      iconType: 'Shield',
      title: 'Partnerships & Corporate Retreats',
      description:
        'Open for public-private partnerships, government tourism empanelment, and advance corporate retreat planning.',
    },
  ],
  pricing: [
    { type: 'Phase 1 Eco-Cottages & Villas (2027)', price: 'Pre-Opening Enquiry' },
    { type: 'Ayurveda & Mindfulness Retreats', price: 'Custom Group Packages' },
    { type: '500+ Guest MICE & Destination Weddings', price: 'Custom Corporate Proposals' },
  ],
  availabilityNotes:
    'Upcoming Flagship Project — Phase 1 (40 Eco-Villas, Spa & Dining) launching 2027; Phase 2 adds a 500-guest MICE amphitheater. Contact our corporate desk for partnerships, institutional empanelment, or advance retreat enquiries.',
  enquiryLink:
    '/enquiry/hospitality?service=hospitality&property=Resort%20SuvarnKonkan%20Palace',
  listIcon: 'Hotel',
  listColor: 'bg-amber-50 text-amber-600',
  isCustomLink: false,
  customLinkUrl: '',
};

upsertHospitality(PROJECT_DATA).catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
