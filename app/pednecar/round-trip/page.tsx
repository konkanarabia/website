import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Round-Trip Taxi Service — PedneCar Goa',
  description:
    'Same-day and multi-day round-trip tourist cab packages for Goa sightseeing, Dudhsagar trips, Konkan heritage trails, and family excursions.',
  alternates: { canonical: '/pednecar/round-trip' },
};

export default function RoundTripTaxiPage() {
  return (
    <PedneCarDivisionView
      slug="round-trip"
      badge="Day Excursions & Multi-Day Returns"
      title="Round-Trip"
      highlight="Taxi Packages"
      description="Retain one trusted chauffeur and vehicle throughout your North-South sightseeing, spice plantation trails, or multi-day coastal excursion."
      highlights={[
        'Same dedicated chauffeur throughout your itinerary',
        'Flexible sightseeing stops without per-trip rebooking',
        'Safe overnight parking & inter-district permit compliance',
        'Ideal for families, weddings & small groups',
      ]}
      routeExamples={[
        { route: 'Goa Full-Day Sightseeing Loop', note: 'Round-trip from hotel to heritage churches, forts & beaches' },
        { route: 'Mollem / Spice Plantation Day Return', note: 'Guided wait-and-return private cab charter' },
        { route: 'Goa ↔ Malvan / Sindhudurg Fort Day Return', note: 'Scenic day excursion returning same evening' },
        { route: 'Multi-Day Coastal Loop', note: 'Dedicated multi-day tourist cab on confirmed package rate' },
      ]}
    />
  );
}
