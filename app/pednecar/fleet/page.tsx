import type { Metadata } from 'next';
import PedneCarDivisionView from '@/components/site/PedneCarDivisionView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'PedneCar Vehicle Fleet — Goa',
  description:
    'Browse licensed yellow-plate Toyota Rumion 7-seater MUVs, executive sedans, and Tempo Travelers operated by PedneCar in Mapusa, Goa.',
  alternates: { canonical: '/pednecar/fleet' },
};

export default function PedneCarFleetPage() {
  return (
    <PedneCarDivisionView
      slug="fleet"
      badge="Licensed Yellow-Plate Goa Fleet • Est. 2010"
      title="PedneCar"
      highlight="Vehicle Fleet"
      description="Clean, air-conditioned tourist taxis, Toyota Rumion 7-seater family MUVs, and group coaches stationed in Mapusa with uniformed, route-verified chauffeurs."
      highlights={[
        'Registered Goa yellow-plate commercial tourist permits',
        'Toyota Rumion 7-seater MUVs & luxury Tempo Travelers',
        'Thorough pre-trip interior sanitization & AC readiness',
        'Direct Mapusa dispatch helpline (+91 86258 07465)',
      ]}
    />
  );
}
