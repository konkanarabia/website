import type { Metadata } from 'next';
import Partners from "../components/partners";
import DivisionEnquiryBox from "@/components/site/DivisionEnquiryBox";

export const metadata: Metadata = {
  title: "Global Travel, B2B & Hospitality Partners",
  description: "Explore our network of global partners including luxury hotels, airlines, booking platforms, and B2B alliances.",
  alternates: { canonical: '/partners' },
};

export default function PartnersPage() {
  return (
    <div className="pt-20 bg-slate-50">
      <Partners headingTag="h1" />
      <section id="b2b-enquiry" className="container mx-auto px-4 max-w-4xl pb-20 scroll-mt-24">
        <DivisionEnquiryBox
          travelType="B2B Partnership"
          defaultDestination="Hospitality / Travel Partnership"
          destinationLabel="Partner Sector / Corridor"
          title="Initiate a B2B Partnership Enquiry"
          subtitle="Share your travel agency, hotel group, DMC corridor, or corporate tie-up proposal."
          destinationPlaceholder="e.g., Travel Agency / Resort Chain / Inbound DMC / Corporate Tie-up"
          submitLabel="Submit Partnership Proposal"
        />
      </section>
    </div>
  );
}
