import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Compass, Globe, Heart, ShieldCheck, Sparkles, Target } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Mission & Vision',
  description:
    'Explore KonkanArabia Hospitality Group’s mission, Vision 2030 coastal-global outlook, core hospitality values, and commitment to the Ministry of Tourism NIDHI pledge.',
  alternates: { canonical: '/mission-vision' },
};

const CORE_VALUES = [
  {
    title: 'Guest-First Respect',
    description:
      'Grounded in Atithi Devo Bhava principles: every traveler and business partner is central to our purpose, never an interruption.',
    icon: Heart,
  },
  {
    title: 'Authentic Cultural Warmth',
    description:
      'Preserving genuine Konkan & Malvani warmth across every stay, regional meal, and coastal excursion.',
    icon: Sparkles,
  },
  {
    title: 'Operational Precision',
    description:
      'Applying transparent processes, licensed vehicles, verified stays, and international service standards modeled on global hospitality hubs.',
    icon: ShieldCheck,
  },
  {
    title: 'Sustainable Coastal Stewardship',
    description:
      'Committed to safe, honorable, and responsible tourism under the Ministry of Tourism NIDHI Pledge (Reg. EGA000031).',
    icon: Award,
  },
];

export default function MissionVisionPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Purpose & Direction"
        title="Mission &"
        highlight="Vision"
        description="Positioning the Konkan coast and Indian hospitality on the global map through ethical operations, cultural pride, and seamless international partnerships."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Mission & Vision', href: '/mission-vision' },
        ]}
        actions={[
          { label: 'Read Our Story', href: '/story' },
          { label: 'Official Certifications', href: '/certifications', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#004e7c] text-white flex items-center justify-center">
              <Target className="h-6 w-6" />
            </div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#0066a1]">
              Our Mission
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Deliver Trusted, End-to-End Hospitality Across Borders
            </h2>
            <p className="text-slate-600 leading-relaxed">
              We exist to design seamless travel, resort stays, licensed tourist transport, culinary destinations, and visa support connecting Maharashtra’s Konkan coast, Goa, major Indian hubs, Dubai (UAE), and European corridors with uncompromising transparency.
            </p>
          </div>

          <div className="bg-[#004e7c] text-white rounded-3xl shadow-soft p-8 sm:p-10 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center">
              <Compass className="h-6 w-6" />
            </div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-300">
              Our Vision
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              Positioning Konkan on the Global Hospitality Stage
            </h2>
            <p className="text-slate-200 leading-relaxed">
              To establish the Konkan coast and our multi-division ecosystem—anchored by Resort SuvarnKonkan Palace (2027), PedneCar transport, Mumbai to Malabar culinary venues, and international alliances—as globally admired benchmarks for coastal hospitality.
            </p>
          </div>
        </div>

        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
              Four Pillars Guiding Every Division
            </h2>
            <p className="text-slate-600">
              How our teams across Vashi, Malvan, Mapusa, Dubai, and European partner offices measure quality.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4 hover:shadow-lift transition-shadow"
              >
                <div className="h-11 w-11 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                  <val.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  {val.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <Globe className="h-3.5 w-3.5" />
              NIDHI & Tourism Registrations
            </div>
            <h3 className="text-2xl font-serif font-bold text-slate-900">
              Backed by Statutory Accountability
            </h3>
            <p className="text-sm sm:text-base text-slate-600">
              Inspect our verified Ministry of Corporate Affairs, MSME Udyam, Maharashtra Tourism, Goa Tourism, and NIDHI compliance certificates.
            </p>
          </div>
          <Link href="/certifications">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6 h-12">
              View All Credentials
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
