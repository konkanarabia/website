import type { Metadata } from 'next';
import Link from 'next/link';
import { Waves, ShieldAlert, Anchor } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Water Sports — Devbag, Tarkarli & Goa',
  description:
    'Coastal water sports combinations coordinated alongside Siddhivinayak Devbag Beach Resort and Goa Hospitality stays.',
  alternates: { canonical: '/hospitality/water-sports' },
};

export default function WaterSportsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Marine Adventure Desk"
        title="Konkan & Goa"
        highlight="Water Sports"
        description="Supervised coastal water-sports coordination paired seamlessly with stays at Siddhivinayak Devbag, Malvan, and North Goa resorts."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Experiences', href: '/hospitality/experiences' },
          { label: 'Water Sports', href: '/hospitality/water-sports' },
        ]}
        imageSrc="/hero/hero-konkan-resort.webp"
        actions={[
          { label: 'Request Activity Bundle', href: '/enquiry/hospitality' },
          { label: 'All Experiences', href: '/hospitality/experiences', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Scuba & Snorkeling',
              desc: 'Calm coastal waters near Sindhudurg / Tarkarli offering beginner-friendly guided diving sessions.',
              icon: Anchor,
            },
            {
              title: 'Surface Water Rides',
              desc: 'Jet-ski rides, banana boats, bumper rides & coastal parasailing coordinated with local licensed operators.',
              icon: Waves,
            },
            {
              title: 'Safety & Weather First',
              desc: 'All marine bookings remain subject to tide schedules, sea state, and Maharashtra / Goa maritime advisories.',
              icon: ShieldAlert,
            },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
              <item.icon className="h-7 w-7 text-[#0066a1]" />
              <h2 className="text-lg font-serif font-bold text-slate-900">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-serif font-bold text-slate-900">Plan Your Devbag or Goa Stay + Water Sports</h3>
            <p className="text-sm text-slate-600">Select preferred dates via our Hospitality desk.</p>
          </div>
          <Link href="/enquiry/hospitality">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-6">Enquire Now</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
