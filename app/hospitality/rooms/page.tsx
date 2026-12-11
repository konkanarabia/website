import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BedDouble, CheckCircle2 } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';
import { getHospitality } from '@/app/actions/hospitality';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Resort Room Types & Suites',
  description:
    'Explore Deluxe King rooms, Twin Balcony suites, and Poolside Cottages across KonkanArabia Hospitality properties in Goa and Konkan.',
  alternates: { canonical: '/hospitality/rooms' },
};

const ROOM_CATEGORIES = [
  {
    name: 'Deluxe King Room',
    image: '/hospitality/la-casa-royale/deluxe-king-room.webp',
    tagline: 'Couples & Solo Travelers',
    features: ['King-size upholstered bed', 'Air conditioning & smart TV', 'Modern ensuite bathroom', 'Complimentary resort Wi-Fi'],
  },
  {
    name: 'Twin Balcony Room',
    image: '/hospitality/la-casa-royale/twin-balcony-room.webp',
    tagline: 'Friends, Groups & Corporate Stays',
    features: ['Two ergonomic twin beds', 'Private sit-out balcony view', 'Seating lounge sofa & TV', 'Workspace desk readiness'],
  },
  {
    name: 'Courtyard Pool Cottages',
    image: '/hospitality/la-casa-royale/courtyard-pool-cottages.webp',
    tagline: 'Families & Longer Retreats',
    features: ['Ground-level lawn access', 'Steps from swimming pool & kids zone', 'Tropical courtyard landscaping', 'Private resort ambiance'],
  },
];

export default async function HospitalityRoomsPage() {
  const properties: any[] = await getHospitality();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Accommodations & Stays"
        title="Resort"
        highlight="Room Types & Suites"
        description="Explore verified guest accommodation formats available across our managed properties in Devbag (Malvan) and North Goa."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Room Types', href: '/hospitality/rooms' },
        ]}
        imageSrc="/hospitality/la-casa-royale/aerial-twilight-pool.webp"
        actions={[
          { label: 'Check Room Availability', href: '/hospitality/availability' },
          { label: 'All Properties', href: '/hospitality', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {ROOM_CATEGORIES.map((room) => (
            <article
              key={room.name}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-60 w-full bg-slate-100">
                  <Image src={room.image} alt={room.name} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 text-[#004e7c] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                    {room.tagline}
                  </span>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#004e7c]">
                    <BedDouble className="h-5 w-5" />
                    <h2 className="text-xl font-serif font-bold text-slate-900">{room.name}</h2>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {room.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                <Link href="/enquiry/hospitality" className="block">
                  <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                    Enquire Room Dates
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {properties.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Select a Property for Live Room Availability
            </h2>
            <div className="flex flex-wrap gap-3">
              {properties.map((p) => (
                <Link key={p.id} href={`/hospitality/${p.id}`}>
                  <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c]">
                    {p.name}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
