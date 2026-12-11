import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'One-Way Taxi Service — PedneCar Goa & Konkan',
  description:
    'Point-to-point one-way tourist taxi drops between Goa airports, hotels, railway stations (Thivim, Madgaon, Karmali), Malvan, and Mumbai/Pune.',
  alternates: { canonical: '/pednecar/one-way' },
};

export default function OneWayTaxiPage() {
  return (
    <PedneCarDivisionView
      slug="one-way"
      badge="Direct Point-to-Point Drops"
      title="One-Way"
      highlight="Taxi Transfers"
      description="Hassle-free one-way inter-hotel, railway station (Thivim, Karmali, Madgaon), airport, and intercity Konkan/Maharashtra drops."
      highlights={[
        'Pay clearly for confirmed point-to-point route distance',
        'Hotel-to-airport & railway station punctual departures',
        'Comfortable family seating with dedicated trunk space',
        'Advance confirmed dispatch with zero last-minute surprises',
      ]}
      routeExamples={[
        { route: 'Thivim / Karmali / Madgaon Railway Drops', note: 'Synchronized with Konkan Railway arrivals' },
        { route: 'North Goa ↔ South Goa Hotel Shifts', note: 'Door-to-door resort transfer with luggage assistance' },
        { route: 'Goa ↔ Malvan / Devbag / Tarkarli', note: 'Quick coastal highway one-way drop' },
        { route: 'Goa ↔ Kolhapur / Pune / Mumbai Highway Drop', note: 'Confirmed intercity one-way quotes on request' },
      ]}
    />
  );
}
