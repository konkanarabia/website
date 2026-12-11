import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';

export const metadata: Metadata = {
  title: 'Corporate Travel Management',
  description:
    'Managed corporate travel, executive flights, Dubai & Goa transit logistics, PedneCar fleet access, and GST invoicing for enterprises.',
  alternates: { canonical: '/corporate/travel' },
};

export default function CorporateTravelPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Enterprise Mobility & Travel Desk"
        title="Corporate"
        highlight="Travel Management"
        description="Dedicated executive itinerary planning, Navi Mumbai & Dubai visa coordination, GST billing, and PedneCar business fleet support."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Corporate Travel', href: '/corporate/travel' },
        ]}
        imageSrc="/hero/hero-dubai.webp"
        actions={[
          { label: 'Corporate Events & MICE', href: '/corporate/events', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <DivisionEnquiryBox
          title="Corporate Account & Travel Brief"
          subtitle="Specify your organization name, domestic/Dubai travel corridors, monthly trip volume or upcoming offsite headcount."
          travelType="corporate-travel"
          defaultDestination="India & UAE Corporate Corridor"
          destinationLabel="Company Name & Travel Corridor *"
          submitLabel="Submit Corporate Travel Enquiry"
        />
      </div>
    </div>
  );
}
