import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Goa Tourist Taxi Services — PedneCar',
  description:
    'Licensed Goa tourist taxi services covering MOPA & Dabolim airport pickups, North & South Goa sightseeing, one-way drops, outstation, and hourly charters.',
  alternates: { canonical: '/pednecar/taxi-services' },
};

export default function PedneCarTaxiServicesPage() {
  return (
    <PedneCarDivisionView
      slug="taxi-services"
      badge="Complete Goa Mobility"
      title="PedneCar Tourist"
      highlight="Taxi Services"
      description="Reliable door-to-door tourist cab operations across North Goa beaches, South Goa resorts, Panaji, Mapusa, and coastal Konkan corridors."
      highlights={[
        'MOPA & Dabolim (GOI) punctual airport greeting',
        'Full-day North & South Goa sightseeing tours',
        'Transparent driver-cum-chauffeur hourly & day charters',
        'No app surge uncertainty — advance confirmed bookings',
      ]}
      routeExamples={[
        { route: 'North Goa Fort & Beach Circuit', note: 'Aguada, Candolim, Calangute, Baga, Anjuna, Vagator' },
        { route: 'South Goa Heritage & Relaxation', note: 'Old Goa Churches, Panjim, Dona Paula, Colva, Palolem' },
        { route: 'Airport Arrival Transfers', note: 'Manohar International (MOPA) & Dabolim Airport (GOI)' },
        { route: 'Coastal Konkan Extensions', note: 'Sawantwadi, Vengurla, Malvan, Devbag, Tarkarli' },
      ]}
    />
  );
}
