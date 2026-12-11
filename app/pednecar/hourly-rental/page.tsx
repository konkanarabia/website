import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Hourly Taxi & Car Rental — PedneCar Goa',
  description:
    'Flexible 4-hour, 8-hour, and 12-hour chauffeur-driven tourist cab charters in North & South Goa for shopping, meetings, and beach hopping.',
  alternates: { canonical: '/pednecar/hourly-rental' },
};

export default function HourlyRentalPage() {
  return (
    <PedneCarDivisionView
      slug="hourly-rental"
      badge="Flexible Local Charters"
      title="Hourly Cab"
      highlight="Rentals in Goa"
      description="Hire a dedicated air-conditioned Toyota Rumion MUV, sedan, or coach with chauffeur on 4-hour, 8-hour, or full-day blocks across Goa."
      highlights={[
        '4-Hour / 8-Hour / 12-Hour dedicated standby blocks',
        'Ideal for Panaji meetings, dining & shopping stops',
        'Transparent extra-hour & kilometer disclosures upfront',
        'Immediate booking confirmation via Mapusa desk',
      ]}
      routeExamples={[
        { route: '4-Hour Panjim Business / Dining Run', note: 'Point-to-multi-stop convenience within North/Central Goa' },
        { route: '8-Hour Complete Beach & Spice Tour', note: 'Full daytime Goa charter tailored to your schedule' },
        { route: 'Evening Dining & Casino Wait-and-Return', note: 'Guaranteed late-evening safe chauffeur pickup' },
        { route: 'Wedding Guest Venue Shuttle Block', note: 'Continuous hotel-to-venue loops for ceremony guests' },
      ]}
    />
  );
}
