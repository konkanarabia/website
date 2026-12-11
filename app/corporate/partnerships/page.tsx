import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'B2B Travel & Hospitality Partnerships',
  description:
    'Collaborate with KonkanArabia Hospitality Group as a travel agent, resort supplier, fleet operator, or destination management partner.',
  alternates: { canonical: '/corporate/partnerships' },
};

export default function CorporatePartnershipsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Trade & Supplier Alliances"
        title="B2B"
        highlight="Partnerships"
        description="Long-term trade collaborations connecting global travel agencies, coastal properties, vehicle fleets, and hospitality suppliers."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'B2B Partnerships', href: '/corporate/partnerships' },
        ]}
        actions={[
          { label: 'View Airline & Brand Partners', href: '/partners', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <DivisionEnquiryBox
          title="Initiate a B2B Partnership Enquiry"
          subtitle="Share your agency, property group, DMC corridor, or corporate partnership proposal."
          travelType="b2b-partnership"
          defaultDestination="B2B Trade Alliance"
          destinationLabel="Organization & Trade Category *"
          destinationPlaceholder="e.g., Travel Agency / Resort Chain / Inbound DMC / Corporate Tie-up"
          submitLabel="Submit B2B Partnership Proposal"
        />

        <div className="text-center">
          <Link href="/europe-joint-venture">
            <Button variant="link" className="text-[#004e7c] font-semibold">
              Explore our active European Joint Venture →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
