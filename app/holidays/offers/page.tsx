import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Special Offers & Seasonal Packages',
  description:
    'Discover featured seasonal holiday packages, coastal resort specials, and group travel enquiries across KonkanArabia Hospitality Group.',
  alternates: { canonical: '/holidays/offers' },
};

export default function SpecialOffersPage() {
  return (
    <HolidayCategoryView
      slug="offers"
      badge="Featured Value & Early Planning"
      title="Special Offers &"
      highlight="Featured Packages"
      description="Explore featured domestic & international journeys and submit an early-bird group or seasonal quote enquiry directly with our planners."
      travelTypeParam="special-offer"
      filterMode="all"
      heroImage="/hero/hero-coastal-dining.webp"
      highlights={[
        'Early-bird seasonal room allocation requests',
        'Multi-city package bundling with PedneCar transfers',
        'Zero fake flash countdowns — real confirmed supplier rates',
        'Transparent multi-currency quote comparisons',
      ]}
    />
  );
}
