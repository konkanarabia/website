import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';

export const metadata: Metadata = {
  title: 'Fleet Partner Registration — PedneCar',
  description:
    'Attach licensed yellow-plate tourist sedans, Toyota Rumion MUVs, or Tempo Travelers with PedneCar’s Mapusa, Goa and Konkan fleet network.',
  alternates: { canonical: '/pednecar/fleet-partner' },
};

export default function FleetPartnerPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Vendor & Fleet Onboarding"
        title="PedneCar Fleet"
        highlight="Partner Registration"
        description="Are you a commercial yellow-plate vehicle owner or tourist operator in Goa or coastal Maharashtra? Submit your fleet details for partnership review."
        breadcrumbs={[
          { label: 'PedneCar Goa Fleet', href: '/pednecar' },
          { label: 'Fleet Partner Registration', href: '/pednecar/fleet-partner' },
        ]}
        imageSrc="/vehicles/pednecar-hero-banner.jpg"
        actions={[
          { label: 'Driver Careers', href: '/pednecar/driver-careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <DivisionEnquiryBox
          title="Register Your Commercial Vehicle or Fleet"
          subtitle="Provide vehicle models, permit type (All-India / Goa Yellow-Plate), city base, and owner details. Note: Valid commercial insurance, fitness, and permit documents are required at inspection."
          travelType="fleet-partner-registration"
          defaultDestination="Mapusa / North Goa"
          destinationLabel="Vehicle Operating Base (City / State) *"
          destinationPlaceholder="e.g., Mapusa Goa, Panjim, Margao, Sawantwadi, Vashi"
          submitLabel="Submit Fleet Partner Application"
        />
      </div>
    </div>
  );
}
