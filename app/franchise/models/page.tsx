import type { Metadata } from 'next';
import Link from 'next/link';
import { Store, UtensilsCrossed, Hotel, Car } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Franchise Investment Models',
  description:
    'Explore KonkanArabia culinary and hospitality franchise formats including Mumbai to Malabar Food Express QSR, Coastal Fine Dine, Boutique Stay & Fleet models.',
  alternates: { canonical: '/franchise/models' },
};

const FRANCHISE_MODELS = [
  {
    name: 'Mumbai to Malabar Express (QSR / Kiosk)',
    brand: 'Culinary Food Express',
    idealFor: 'High-footfall transit plazas, malls, food courts & coastal highways',
    desc: 'Streamlined kitchen footprint delivering signature Mumbai–Sindhudurg–Goa–Malabar quick service plates and beverages.',
    icon: Store,
  },
  {
    name: "Suvarna's Konkan Swad (Full-Service Dining)",
    brand: 'Casual & Family Dining',
    idealFor: 'City neighborhoods, commercial hubs & coastal destination corridors',
    desc: 'Sit-down family hospitality showcasing regional Malvani, Konkani & seafood delicacies with warm coastal interiors.',
    icon: UtensilsCrossed,
  },
  {
    name: 'KonkanArabia Coastal Stay & Resort Partner',
    brand: 'Hospitality Branding',
    idealFor: 'Independent beach resorts, heritage cottages & boutique hotels (10+ keys)',
    desc: 'Standardized property branding, direct holiday-package pipeline integration & hospitality SOP onboarding.',
    icon: Hotel,
  },
  {
    name: 'PedneCar Regional Mobility Affiliate',
    brand: 'Licensed Tourist Fleet',
    idealFor: 'Licensed regional transport operators in Goa & Konkan tourist zones',
    desc: 'Fleet integration aligned with KonkanArabia airport arrival corridors and holiday package transfers.',
    icon: Car,
  },
];

export default function FranchiseModelsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Franchise Ecosystem"
        title="Franchise"
        highlight="Investment Models"
        description="Modular partnerships across culinary express formats, sit-down coastal dining, boutique resort branding, and regional tourist mobility."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Investment Models', href: '/franchise/models' },
        ]}
        imageSrc="/services/mumbai-to-malabar-express.webp"
        actions={[
          { label: 'Apply for Franchise', href: '/franchise/apply' },
          { label: 'Franchise Terms & Disclosures', href: '/franchise-terms', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <PlaceholderNotice
          variant="legal"
          tag="COMMERCIAL DISCLOSURES"
          title="Financial Estimates & Format Capex Shared Upon Formal Qualification"
          message="Exact franchise fees, capex estimates, territory rights, and unit-economic worksheets depend on real-estate location, city tier, and format. No speculative ROI or revenue guarantees are published online; confirmed disclosures are presented formally after screening."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FRANCHISE_MODELS.map((m) => (
            <div
              key={m.name}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                  <m.icon className="h-6 w-6" />
                </div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                  {m.brand}
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  {m.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                <p className="text-xs font-semibold text-slate-500 pt-1">
                  <strong>Best Suited For:</strong> {m.idealFor}
                </p>
              </div>
              <Link href="/franchise/apply">
                <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                  Request Format Proposal
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
