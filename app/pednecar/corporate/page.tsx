import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Corporate Fleet & Event Transportation — PedneCar',
  description:
    'Scheduled corporate commutes, executive delegates, MOPA/GOI VIP pickups, and conference coach fleets in Goa and Mumbai corridors.',
  alternates: { canonical: '/pednecar/corporate' },
};

export default function PedneCarCorporatePage() {
  return (
    <PedneCarDivisionView
      slug="corporate"
      badge="Enterprise & MICE Mobility"
      title="Corporate"
      highlight="Transportation"
      description="Coordinated executive airport transfers, multi-vehicle Tempo Traveler convoys, and GST-billed corporate transportation solutions."
      highlights={[
        'GST-compliant corporate billing (GSTIN: 27AAKCK6182G1Z7)',
        'Dedicated fleet marshal coordination for large groups',
        'Clean sedans, Toyota Rumion MUVs & luxury Tempo Travelers',
        'Synchronized with corporate offsite & hotel bookings',
      ]}
      routeExamples={[
        { route: 'Leadership Offsite Convoys (Goa)', note: 'Synchronized multi-flight MOPA/GOI arrivals to resort' },
        { route: 'Dealer & Conference Shuttle Fleet', note: 'Multi-coach scheduling for hotels & banquet venues' },
        { route: 'VIP Guest Chauffeur Allocation', note: 'Verified uniformed drivers for corporate delegations' },
        { route: 'Destination Wedding Family Transport', note: 'Dedicated standby vehicle desk at host hotels' },
      ]}
    />
  );
}
