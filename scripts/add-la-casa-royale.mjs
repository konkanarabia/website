import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(rootDir, '.env') });

const IMAGE_PATHS = [
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707773/hospitalitys/la-casa-royale/exterior-twilight.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707774/hospitalitys/la-casa-royale/entrance-lobby-exterior.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707775/hospitalitys/la-casa-royale/courtyard-pool-cottages.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707777/hospitalitys/la-casa-royale/pool-fountain-cottages.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707778/hospitalitys/la-casa-royale/pool-kids-section.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707779/hospitalitys/la-casa-royale/aerial-twilight-pool.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707780/hospitalitys/la-casa-royale/aerial-courtyard-parking.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707782/hospitalitys/la-casa-royale/evening-grounds-aerial.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707783/hospitalitys/la-casa-royale/poolside-wing-lawn.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707785/hospitalitys/la-casa-royale/main-building-courtyard.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707786/hospitalitys/la-casa-royale/deluxe-king-room.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707787/hospitalitys/la-casa-royale/twin-balcony-room.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707789/hospitalitys/la-casa-royale/room-amenities-tv-sofa.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707790/hospitalitys/la-casa-royale/modern-bathroom.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707791/hospitalitys/la-casa-royale/terrace-restaurant.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707792/hospitalitys/la-casa-royale/dining-tables.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707793/hospitalitys/la-casa-royale/terrace-celebration-setup.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707794/hospitalitys/la-casa-royale/reception-desk.webp',
  'https://res.cloudinary.com/dm2i0nggm/image/upload/v1796707795/hospitalitys/la-casa-royale/google-maps-location.webp',
];

const HOTEL_DATA = {
  name: 'La Casa Royale',
  description:
    'Boutique Swimming Pool Resort near Devbag Beach & Tarkarli, Malvan — AC Rooms, Terrace Dining & Garden Courtyard',
  image: IMAGE_PATHS[0],
  images: IMAGE_PATHS,
  location: 'Devbag, Malvan, Sindhudurg, Maharashtra',
  address:
    '587 & 588, Chopadekar Wadi, Shri Krishna Mandir Bus Stop, Devbag Sangam Rd, Devbag, Malvan, Maharashtra 416606',
  phone: '+91 77769 58476',
  checkInTime: '2:00 PM',
  checkOutTime: '12:00 PM',
  mapUrl: 'https://maps.app.goo.gl/ztHVQfBbX3bwhdLD7',
  mapEmbedUrl: 'https://www.google.com/maps?q=15.9749586,73.4986954&z=16&output=embed',
  coordinates: {
    lat: 15.9749586,
    lng: 73.4986954,
  },
  details: [
    '<h3>Coastal Comfort Steps from Devbag Beach</h3>',
    '<p><strong>La Casa Royale</strong> is a modern boutique resort nestled along Devbag Sangam Road in Malvan, just a short walk from the shores of Devbag Beach and minutes from Tarkarli Beach. Set within a palm-fringed courtyard, the property pairs contemporary rooms and cottages with an outdoor swimming pool and warm Konkan hospitality.</p>',
    '<h3>Accommodations &amp; On-Site Highlights</h3>',
    '<ul>',
    '<li><strong>Comfortable AC Rooms:</strong> Choose from Deluxe Double, King, and Pool-View Twin Balcony rooms featuring modern en-suite bathrooms, flat-screen TVs, electric kettles, and cozy bedding.</li>',
    '<li><strong>Swimming Pool &amp; Landscaped Lawn:</strong> Relax beside the circular outdoor pool complete with a decorative lion fountain, gated shallow kids’ section, and evening-lit garden walkways.</li>',
    '<li><strong>Upper-Terrace Dining Hall:</strong> Enjoy freshly prepared local Konkan, Malvani, and multi-cuisine meals in a breezy semi-open terrace restaurant overlooking lush coconut groves.</li>',
    '<li><strong>Explore Malvan &amp; Tarkarli:</strong> Convenient base for Tarkarli Beach (~3 km), Devbag Sangam backwaters, Tsunami Island water sports, and historic Sindhudurg Fort (~9 km).</li>',
    '</ul>',
    '<p>View exact directions on <a href="https://maps.app.goo.gl/ztHVQfBbX3bwhdLD7" target="_blank" rel="noopener noreferrer">Google Maps</a> or enquire below for family, couple, and group bookings with KonkanArabia.</p>',
  ].join(''),
  features: [
    'Outdoor Swimming Pool & Kids Section',
    'Walking Distance to Devbag Beach',
    'AC King, Twin & Deluxe Rooms',
    'Upper-Terrace Dining Restaurant',
    'Pool-View Balconies & Lush Lawn',
    'Free Wi-Fi',
    'Free On-Site Private Parking',
    '24-Hour Front Desk & Room Service',
  ],
  whyChooseUs: [
    {
      iconType: 'Sparkles',
      title: 'Pool & Garden Courtyard',
      description:
        'Illuminated circular swimming pool with fountain, shallow kids zone, and manicured green lawn for families and groups.',
    },
    {
      iconType: 'ShieldCheck',
      title: 'Steps from Devbag Beach',
      description:
        'Located on Devbag Sangam Road within easy walking distance of Devbag Beach and a short drive to Tarkarli water sports.',
    },
    {
      iconType: 'Clock',
      title: 'Flexible Group & Family Stays',
      description:
        'Ideal for couples, families, and small celebration gatherings with upper-terrace dining and private on-site parking.',
    },
    {
      iconType: 'Shield',
      title: 'Verified KonkanArabia Desk',
      description:
        'Seamless stay coordination paired with KonkanArabia sightseeing, Tarkarli excursions, and Goa/Konkan transfers.',
    },
  ],
  pricing: [
    { type: 'Deluxe Room (Double Bed)', price: 'From ₹3,500/night' },
    { type: 'King / Twin Pool-View Room', price: 'From ₹4,500/night' },
    { type: 'Peak Season / Weekend Tariff', price: 'From ₹5,500/night' },
  ],
  availabilityNotes:
    'Check-in: 2:00 PM • Check-out: 12:00 PM. Tariffs vary by room view, weekend demand, and holiday seasons; contact KonkanArabia for custom meal plans and group rates.',
  enquiryLink: '/enquiry/hospitality?service=hospitality&property=La%20Casa%20Royale',
  listIcon: 'Hotel',
  listColor: 'bg-amber-50 text-amber-600',
  isCustomLink: false,
  customLinkUrl: '',
};

function verifyPublicAssets() {
  for (const imgPath of IMAGE_PATHS) {
    if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) continue;
    const absPath = path.join(rootDir, 'public', imgPath.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing public image asset: ${absPath}`);
    }
  }
}

async function main() {
  verifyPublicAssets();

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set in .env');
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });

  try {
    const col = mongoose.connection.db.collection('hospitalities');
    const existing = await col.findOne({ name: { $regex: /^la casa royale$/i } });
    const now = new Date();

    if (existing) {
      await col.updateOne(
        { _id: existing._id },
        {
          $set: {
            ...HOTEL_DATA,
            id: existing.id,
            updatedAt: now,
          },
        },
      );
      console.log(`Updated existing hospitality record: id=${existing.id} (${HOTEL_DATA.name})`);
    } else {
      const last = await col.find().sort({ id: -1 }).limit(1).toArray();
      const nextId = last[0]?.id ? Number(last[0].id) + 1 : 100;
      const doc = {
        ...HOTEL_DATA,
        id: nextId,
        createdAt: now,
        updatedAt: now,
      };
      const result = await col.insertOne(doc);
      console.log(`Inserted new hospitality record: id=${nextId}, _id=${result.insertedId}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
