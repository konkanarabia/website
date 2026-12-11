import type { Metadata } from 'next';
import Link from 'next/link';
import { Globe, MapPin } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'International Partnerships & Global Alliances',
  description:
    'Explore KonkanArabia’s India–UAE operations through KonkanArabia Tourism LLC Dubai and cross-border European & Southeast Asian alliances.',
  alternates: { canonical: '/corporate/international' },
};

const CORRIDORS = [
  {
    title: 'Dubai & GCC Operations Hub',
    entity: 'KonkanArabia Tourism LLC (Al Barsha 1, Dubai)',
    desc: 'Supporting UAE tourist visas, curated luxury desert & city packages, group departures, and cross-border NRI / corporate travel logistics.',
  },
  {
    title: 'European Travel Corridor Alliance',
    entity: 'KonkanArabia Holidays × Travel Studio by Eva Pérez',
    desc: 'Connecting Madrid, Warsaw, Paris, Zurich & Rome leisure routes with inbound European visitors exploring Konkan coast and Goa.',
  },
  {
    title: 'South & Southeast Asian Circuits',
    entity: 'Partner DMC Coordination',
    desc: 'Established contracting across Vietnam, Thailand, Bali, Maldives, Sri Lanka, Singapore/Central Asia & Japan itineraries.',
  },
];

export default function CorporateInternationalPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Cross-Border Hospitality"
        title="International"
        highlight="Partnerships"
        description="Bridging regional Konkan & Indian hospitality with Middle East (UAE) operations and European strategic alliances."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'International Partnerships', href: '/corporate/international' },
        ]}
        imageSrc="/hero/hero-dubai.webp"
        actions={[
          { label: 'Europe Joint Venture Showcase', href: '/europe-joint-venture' },
          { label: 'Global Offices', href: '/corporate/global-offices', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CORRIDORS.map((c) => (
            <div key={c.title} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center">
                <Globe className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-serif font-bold text-slate-900">{c.title}</h2>
              <p className="text-xs font-bold text-amber-700 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{c.entity}</span>
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/corporate/partnerships">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Discuss an International Alliance
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
