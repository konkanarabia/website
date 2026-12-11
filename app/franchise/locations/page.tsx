import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Target Franchise Locations & Corridors',
  description:
    'Priority franchise territories across Navi Mumbai, Mumbai MMR, Sindhudurg, Goa, coastal Karnataka/Malabar, Pune, and UAE hubs.',
  alternates: { canonical: '/franchise/locations' },
};

const CORRIDORS = [
  {
    zone: 'Mumbai Metropolitan Region & Pune',
    cities: ['Navi Mumbai (Vashi / Belapur / Panvel)', 'Mumbai Suburbs & South Mumbai', 'Thane & Kalyan', 'Pune Commercial Hubs'],
    focus: 'High-footfall QSR kiosks, express dining counters & corporate hubs',
  },
  {
    zone: 'Konkan Coast & Goa Tourist Belt',
    cities: ['Malvan & Sindhudurg', 'Sawantwadi & Ratnagiri', 'Mapusa / Panjim / North Goa', 'Margao / South Goa'],
    focus: 'Authentic Konkan Swad dining, resort hospitality affiliates & PedneCar transport partners',
  },
  {
    zone: 'Southern West-Coast Culinary Corridor',
    cities: ['Karwar & Udupi', 'Mangaluru City', 'Kannur & Kozhikode', 'Ernakulam / Kochi'],
    focus: 'Mumbai to Malabar Food Express dine-in and highway travel stops',
  },
  {
    zone: 'UAE & International Hubs',
    cities: ['Dubai (Al Barsha / Karama / Bur Dubai)', 'Sharjah & Abu Dhabi corridors'],
    focus: 'Select expatriate dining & cross-border hospitality alliances via Dubai HQ',
  },
];

export default function FranchiseLocationsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Geographic Expansion"
        title="Priority"
        highlight="Franchise Locations"
        description="Explore open regional markets bridging Maharashtra, Goa, Karnataka, Kerala, and the UAE."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Locations', href: '/franchise/locations' },
        ]}
        imageSrc="/services/franchise/mumbai-to-malabar-food-express-journey-t.webp"
        actions={[
          { label: 'Apply for Territory', href: '/franchise/apply' },
          { label: 'Investment Models', href: '/franchise/models', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CORRIDORS.map((c) => (
            <div key={c.zone} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-[#004e7c]">
                <MapPin className="h-5 w-5 text-amber-600 shrink-0" />
                <h2 className="text-xl font-serif font-bold text-slate-900">{c.zone}</h2>
              </div>
              <ul className="space-y-1.5 text-sm font-medium text-slate-700 list-disc pl-5">
                {c.cities.map((city) => (
                  <li key={city}>{city}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                <strong>Primary Formats:</strong> {c.focus}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/franchise/apply">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Enquire for Your City
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
