import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Outstation Tourist Taxis — PedneCar',
  description:
    'Reliable intercity outstation cabs and 17-seater coaches connecting Goa with Konkan, Kolhapur, Belgaum, Pune, Mumbai, and Gokarna.',
  alternates: { canonical: '/pednecar/outstation' },
};

export default function OutstationTaxiPage() {
  return (
    <PedneCarDivisionView
      slug="outstation"
      badge="Interstate & Coastal Highways"
      title="Outstation"
      highlight="Intercity Taxis"
      description="Comfortable highway-ready Toyota Rumion MUVs, SUVs, and group Tempo Travelers for multi-city journeys originating from Goa, Konkan, or Navi Mumbai."
      highlights={[
        'Experienced highway drivers familiar with Western Ghats routes',
        'Interstate commercial permit & safety readiness',
        'Flexible overnight & multi-stop highway halts',
        'Dedicated corporate & family outstation itineraries',
      ]}
      routeExamples={[
        { route: 'Goa ↔ Devbag / Tarkarli / Sindhudurg', note: 'Scenic coastal Konkan corridor' },
        { route: 'Goa ↔ Gokarna / Murudeshwar / Udupi', note: 'South coastal pilgrimage & beach highway' },
        { route: 'Goa ↔ Kolhapur / Belgaum / Hubballi', note: 'Direct Ghats business & rail/airport links' },
        { route: 'Goa ↔ Pune / Navi Mumbai', note: 'Executive long-distance group travel' },
      ]}
    />
  );
}
