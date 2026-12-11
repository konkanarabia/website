import type { Metadata } from 'next';
import Link from 'next/link';
import { Waves, Compass, Anchor, Utensils } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Water Sports & Coastal Experiences',
  description:
    'Scuba diving, coastal boat excursions, Devbag/Tarkarli water sports, spice farm trails, and cultural hospitality experiences in Konkan & Goa.',
  alternates: { canonical: '/hospitality/experiences' },
};

const EXPERIENCES = [
  {
    title: 'Devbag & Tarkarli Water Sports',
    desc: 'Calm coastal waters ideal for parasailing, banana boat rides, jet-ski sessions, and certified scuba excursions assisted by local licensed marine operators.',
    icon: Waves,
  },
  {
    title: 'Goa Heritage, Island & Backwater Cruises',
    desc: 'Pair La Casa Royale or Goa resort stays with Old Goa walks, Dudhsagar day trips, and sunset Mandovi experiences.',
    icon: Compass,
  },
  {
    title: 'Coastal Forts & Maritime Trails',
    desc: 'Guided excursions to historic Sindhudurg Island Fort, Tarkarli confluence points, and authentic Konkan village walks.',
    icon: Anchor,
  },
  {
    title: 'Curated Malvani Culinary Sessions',
    desc: 'Experience freshly prepared coastal menus inspired by Suvarna’s Konkan Swad during your beach stay.',
    icon: Utensils,
  },
];

export default function HospitalityExperiencesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Curated Recreation & Marine Leisure"
        title="Water Sports &"
        highlight="Coastal Experiences"
        description="Elevate your coastal resort stay with curated Konkan & Goa marine sports, heritage trails, and regional dining excursions."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Experiences & Activities', href: '/hospitality/experiences' },
        ]}
        imageSrc="/hero/hero-konkan-resort.webp"
        actions={[
          { label: 'Book Stay & Activities', href: '/enquiry/hospitality' },
          { label: 'Water Sports Overview', href: '/hospitality/water-sports', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXPERIENCES.map((exp) => (
            <div
              key={exp.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex items-start gap-4"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
                <exp.icon className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-serif font-bold text-slate-900">{exp.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{exp.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Pair Experiences With Your Stay</h2>
            <p className="text-sm text-slate-200 mt-1">
              Note: Seasonal sea conditions and coastal safety regulations govern all water sports scheduling.
            </p>
          </div>
          <Link href="/enquiry/hospitality">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              Add Activities to Stay
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
