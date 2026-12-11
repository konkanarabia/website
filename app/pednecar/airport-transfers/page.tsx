import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'MOPA & Dabolim Airport Transfers — PedneCar Goa',
  description:
    '24/7 pre-booked tourist taxi transfers from Manohar International Airport (MOPA) and Dabolim Airport (GOI) across North & South Goa.',
  alternates: { canonical: '/pednecar/airport-transfers' },
};

export default function AirportTransfersPage() {
  return (
    <PedneCarDivisionView
      slug="airport-transfers"
      badge="MOPA & Dabolim (GOI) Airport Dispatch"
      title="Goa Airport"
      highlight="Transfers"
      description="Skip arrival terminal queues with flight-tracked meet-and-greet pickups from both Manohar International Airport (MOPA) and Dabolim Airport (GOI)."
      highlights={[
        'Flight-number monitored pickup scheduling',
        'Direct drops across Mapusa, Calangute, Candolim, Panjim & South Goa',
        'Generous luggage capacity in Toyota Rumion 7-seater MUVs',
        'Confirmed chauffeur contact shared prior to landing',
      ]}
      routeExamples={[
        { route: 'MOPA (GOX) → Calangute / Baga / Anjuna', note: 'Approx. 45–60 min coastal corridor' },
        { route: 'MOPA (GOX) → Mapusa / Siolim / Morjim / Arambol', note: 'Quick North Goa belt transfer' },
        { route: 'Dabolim (GOI) → Panjim / Candolim / North Goa', note: 'Smooth scenic bridge transfer' },
        { route: 'Dabolim (GOI) → Colva / Benaulim / Cavelossim / Palolem', note: 'Direct South Goa resort drop' },
      ]}
    />
  );
}
