import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarHeart, Sparkles, Utensils, Car } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Resort Stay Offers & Packages',
  description:
    'Seasonal coastal stay combinations, dining bundles, and early pre-opening priority requests across KonkanArabia Hospitality properties.',
  alternates: { canonical: '/hospitality/offers' },
};

export default function HospitalityOffersPage() {
  const packages = [
    {
      title: 'Stay + PedneCar Transfer Combo',
      desc: 'Bundle North Goa or Devbag resort stays with seamless MOPA / Dabolim airport pickups via our in-house PedneCar division.',
      icon: Car,
    },
    {
      title: 'Coastal Culinary Experience Stay',
      desc: 'Pair boutique resort accommodations with authentic Malvani seafood and vegetarian feasts inspired by Konkan Swad.',
      icon: Utensils,
    },
    {
      title: 'Group & Family Villa Block Inquiry',
      desc: 'Coordinate multi-room cottage buyouts for family reunions, corporate offsites, or milestone celebrations.',
      icon: CalendarHeart,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Seasonal Stay Combos"
        title="Resort"
        highlight="Offers & Value Bundles"
        description="Save planning effort with integrated coastal stay + transport + dining packages across our Devbag, Goa, and partner hotels."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Resort Offers', href: '/hospitality/offers' },
        ]}
        imageSrc="/resort_suvarnkonkan_palace.jpg"
        actions={[
          { label: 'Request Seasonal Rate', href: '/enquiry/hospitality' },
          { label: 'Upcoming 2027 Flagship', href: '/hospitality', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-3"
            >
              <div className="h-11 w-11 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                <pkg.icon className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-serif font-bold text-slate-900">{pkg.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{pkg.desc}</p>
            </div>
          ))}
        </div>

        <PlaceholderNotice
          title="Seasonal Tariff Integrity"
          message="KonkanArabia publishes verified quotes tailored to travel dates and group size rather than artificial countdown discounts. Submit your stay window via the Hospitality Enquiry desk for confirmed rates."
        />

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase text-amber-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Integrated Hospitality
            </p>
            <h2 className="text-2xl font-serif font-bold">Request a Stay + Transfer Quote</h2>
          </div>
          <Link href="/enquiry/hospitality">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              Enquire Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
