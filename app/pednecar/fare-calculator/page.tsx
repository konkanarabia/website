import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import FareCalculator from '@/components/site/FareCalculator';

export const metadata: Metadata = {
  title: 'PedneCar Fare Calculator — Goa Taxi Estimator',
  description:
    'Estimate indicative PedneCar taxi and airport transfer ranges across MOPA, Dabolim, One-Way, Round-Trip, Outstation, and Hourly Goa rentals.',
  alternates: { canonical: '/pednecar/fare-calculator' },
};

export default function PedneCarFareCalculatorPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Indicative Trip Planner"
        title="PedneCar"
        highlight="Fare Calculator"
        description="Get an instant planning estimate across airport transfers, one-way drops, round-trip sightseeing, outstation highways, and hourly charters before locking in a confirmed quote."
        breadcrumbs={[
          { label: 'PedneCar Goa Fleet', href: '/pednecar' },
          { label: 'Fare Calculator', href: '/pednecar/fare-calculator' },
        ]}
        imageSrc="/vehicles/pednecar-toyota-rumion.jpg"
        actions={[
          { label: 'View Vehicle Fleet', href: '/pednecar/fleet', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-14">
        <FareCalculator />
      </div>
    </div>
  );
}
