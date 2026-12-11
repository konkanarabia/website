import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';

export const metadata: Metadata = {
  title: 'List Your Property — Hospitality Partners',
  description:
    'Submit your hotel, beachfront cottage, villa, or resort for inclusion or full management with KonkanArabia Hospitality Group.',
  alternates: { canonical: '/hospitality/list-your-property' },
};

export default function ListYourPropertyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Owner Onboarding"
        title="List Your"
        highlight="Hospitality Property"
        description="Connect your resort, homestay, boutique hotel, or heritage villa with KonkanArabia’s regional and international guest network."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'List Your Property', href: '/hospitality/list-your-property' },
        ]}
        imageSrc="/services/siddhivinayak-resort.webp"
        actions={[
          { label: 'Property Management Services', href: '/hospitality/property-management', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14">
        <DivisionEnquiryBox
          title="Submit Property Onboarding Brief"
          subtitle="Provide your property name, city/taluka, total room keys, and preferred engagement model (OTA / Tour Contracting vs Full Management)."
          travelType="property-management"
          defaultDestination=""
          destinationLabel="Property Name & Location (City / State) *"
          destinationPlaceholder="e.g., Sunset Cottages, Tarkarli / North Goa Boutique Hotel (24 keys)"
          submitLabel="Submit Property Listing Request"
        />
      </div>
    </div>
  );
}
