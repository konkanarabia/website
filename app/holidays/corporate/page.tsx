import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Corporate Tours & Team Offsites',
  description:
    'Managed corporate offsite tours, leadership retreats, dealer reward trips, and MICE incentives across India and Dubai.',
  alternates: { canonical: '/holidays/corporate' },
};

export default function CorporateHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="corporate"
      badge="MICE & Executive Retreats"
      title="Corporate"
      highlight="Tours & Retreats"
      description="Turnkey corporate group travel spanning leadership retreats in Goa & Konkan, Dubai reward incentives, conference venues, and GST billing."
      travelTypeParam="corporate-tour"
      filterMode="all"
      heroImage="/hero/hero-delhi-agra.webp"
      highlights={[
        'GST-compliant corporate invoicing (India GSTIN)',
        'Conference halls, AV setups & gala dinners',
        'Synchronized flight & PedneCar coach logistics',
        'Dedicated corporate account coordinator',
      ]}
    />
  );
}
