'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Leaf,
  MapPin,
  Plane,
  Sparkles,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import TranslatedText from '@/components/TranslatedText';
import { fadeUp, inView, spring, stagger } from '@/lib/motion';

const PILLARS = [
  {
    icon: Sun,
    title: 'Yoga & Meditation Pavilions',
    subtitle: 'Mind-Body Harmony Overlooking Mist Gorges',
    points: [
      'Open-air wooden shalas oriented for sunrise mountain views',
      'Resident practitioners for daily Hatha and Pranayama',
      'Silent meditation amphitheater surrounded by biodiversity',
    ],
  },
  {
    icon: Sparkles,
    title: 'Spa & Wellness Sanctuary',
    subtitle: 'Holistic Ayurvedic Therapies & Rejuvenation',
    points: [
      'Traditional Ayurvedic wellness treatments and detox retreats',
      'Guided Panchakarma and herbal poultice therapies',
      'Hydrotherapy steam rooms, cold plunge pools, and herbal baths',
    ],
  },
  {
    icon: Users,
    title: 'Corporate & Mindfulness Retreats',
    subtitle: 'Executive Rejuvenation & Leadership Offsites',
    points: [
      'Custom corporate wellness programs for focus and reset',
      'Sound-healing sessions and guided forest mindfulness trails',
      'Dedicated 500+ guest MICE cliffside banquet and convention space',
    ],
  },
  {
    icon: Utensils,
    title: 'Malvani & Konkan Swad Dining',
    subtitle: "Coastal Gastronomy & Suvarna's Konkan Swad",
    points: [
      'Fresh coastal catch: surmai, pomfret, prawns, and crab',
      'Heirloom Ukadiche Modak, Sol Kadhi, Kombdi Vade & Ghavane',
      'Open coastal kitchen theater with cliffside valley terraces',
    ],
  },
  {
    icon: Compass,
    title: 'Nature-Based Eco-Tourism',
    subtitle: 'Western Ghats Trails & Cultural Excursions',
    points: [
      'Guided walks to Amboli Waterfalls and Kavlesad Valley Point',
      'Rainforest biodiversity trails, birdwatching & night firefly walks',
      'Day tours to Sawantwadi Royal Palace and wooden toy artisans',
    ],
  },
  {
    icon: Leaf,
    title: 'Eco-Conscious Architecture',
    subtitle: 'Authentic Laterite Stone & Sustainable SOPs',
    points: [
      '40 valley-facing eco-cottages and plunge pool suites (Phase 1)',
      'Zero-plastic pledge, solar water heating & farm composting',
      'Aligned with Ministry of Tourism eco-resort standards',
    ],
  },
];

const CONNECTIVITY = [
  { label: 'MOPA Airport (GOX)', detail: '~65 km drive' },
  { label: 'Chipi Airport & Sawantwadi Stn', detail: 'Direct Konkan access' },
  { label: 'Phase 1 Launch', detail: '2027 • 40 Eco-Villas' },
  { label: 'Phase 2 MICE Capacity', detail: '500+ Guest Lawns' },
];

export default function UpcomingProjectShowcase({
  detailHref,
}: {
  detailHref?: string;
}) {
  const enquiryHref =
    '/enquiry/hospitality?service=hospitality&property=Resort%20SuvarnKonkan%20Palace';

  return (
    <section
      id="upcoming-project"
      className="py-24 bg-gradient-to-b from-white via-amber-50/35 to-slate-50 overflow-hidden scroll-mt-20"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          variants={fadeUp}
          {...inView}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-800 text-xs font-bold uppercase tracking-[0.2em] mb-5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <TranslatedText text="Upcoming Flagship Project • Launching 2027" />
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-black text-slate-900 tracking-tight leading-tight mb-4 text-balance">
            <TranslatedText
              text='Resort <span className="text-amber-600">SuvarnKonkan Palace</span>'
              isHtml
            />
          </h2>

          <p className="inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-[#004e7c] mb-4">
            <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
            <TranslatedText text="Amboli Ghat Valley, Sawantwadi, Sindhudurg, Maharashtra — 4-Star Eco-Luxury Resort" />
          </p>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed text-pretty">
            <TranslatedText text="Perched at the scenic confluence of the Western Ghats and coastal Konkan, our upcoming 4-star eco-luxury flagship blends traditional laterite stone architecture with holistic Ayurveda, wellness retreats, and signature Malvani dining." />
          </p>
        </motion.div>

        {/* Main Hero Card */}
        <motion.div
          variants={fadeUp}
          {...inView}
          className="mb-14 rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-soft hover:shadow-lift transition-shadow duration-300"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] overflow-hidden bg-slate-900">
              <Image
                src="/resort_suvarnkonkan_palace.jpg"
                alt="Resort SuvarnKonkan Palace — Unit of KonkanArabia Hospitality Group"
                fill
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md">
                  <TranslatedText text="Upcoming 2027 • 40 Villas" />
                </span>
                <span className="px-3.5 py-1.5 rounded-full bg-slate-900/80 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                  <TranslatedText text="4-Star Eco-Resort" />
                </span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-300 font-bold mb-1">
                  <TranslatedText text="Unit of KonkanArabia Hospitality Group" />
                </p>
                <p className="text-lg sm:text-xl font-serif font-bold">
                  <TranslatedText text="Laterite Stone Heritage Meets Western Ghats Serenity" />
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  <TranslatedText text="Two-Phase Master Development" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 leading-snug">
                  <TranslatedText text="Coastal & Mountain Wellness Destination in Amboli Valley" />
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  <TranslatedText text="Phase 1 introduces 40 valley-view eco-cottages, Ayurvedic spa pavilions, sunrise yoga shalas, and Suvarna's Konkan Swad signature dining in 2027. Phase 2 expands into a 500-guest MICE convention amphitheater and guided rainforest nature circuits." />
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CONNECTIVITY.map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span><TranslatedText text={item.label} /></span>
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      <TranslatedText text={item.detail} />
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {detailHref && (
                  <Link href={detailHref} className="flex-1">
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 py-6 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer">
                      <TranslatedText text="View Project Details" />
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
                <Link href={enquiryHref} className="flex-1">
                  <Button
                    variant={detailHref ? 'outline' : 'default'}
                    className={
                      detailHref
                        ? 'w-full py-6 rounded-2xl font-bold border-slate-300 hover:bg-slate-900 hover:text-white transition-colors cursor-pointer'
                        : 'w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 py-6 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer'
                    }
                  >
                    <TranslatedText text="Pre-Opening & Retreat Enquiry" />
                    {!detailHref && <ArrowRight className="w-4 h-4" />}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 6 Core Pillars */}
        <motion.div
          variants={stagger(0.06, 0.08)}
          {...inView}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14"
        >
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                transition={spring}
              >
                <Card className="h-full border border-slate-200/80 shadow-soft hover:shadow-lift transition-all duration-300 rounded-3xl bg-white">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-serif font-bold text-slate-900 leading-snug">
                          <TranslatedText text={pillar.title} />
                        </h3>
                        <p className="text-xs font-semibold text-amber-700 mt-0.5">
                          <TranslatedText text={pillar.subtitle} />
                        </p>
                      </div>
                    </div>
                    <ul className="space-y-2 pt-1">
                      {pillar.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span><TranslatedText text={pt} /></span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Valley Eco-Tourism & Partnership Banner */}
        <motion.div
          variants={fadeUp}
          {...inView}
          className="rounded-3xl overflow-hidden bg-slate-900 text-white border border-amber-500/20 shadow-2xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 relative h-64 lg:h-full min-h-[260px]">
              <Image
                src="/amboli_valley_clear.jpg"
                alt="Amboli Ghat Mist Valley Panoramic View"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-900/20 to-slate-900/80 hidden lg:block" />
            </div>
            <div className="lg:col-span-7 p-8 sm:p-10 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-widest">
                <TranslatedText text="Project Development Phasing & Partnerships" />
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold">
                <TranslatedText text="Open for Corporate Retreats, Tourism Empanelment & Partnerships" />
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                <TranslatedText text="Designed in alignment with Ministry of Tourism eco-resort standards, Resort SuvarnKonkan Palace welcomes public-private partnerships, institutional tourism empanelment, destination MICE enquiries, and advance retreat planning." />
              </p>
              <div className="pt-2">
                <Link href="/contact" className="inline-flex max-w-full">
                  <Button className="max-w-full whitespace-normal text-center bg-brand-arabia hover:bg-brand-arabia/90 text-slate-950 font-bold px-6 py-5 rounded-xl inline-flex items-center gap-2 cursor-pointer">
                    <TranslatedText text="Connect with KonkanArabia Desk" />
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
