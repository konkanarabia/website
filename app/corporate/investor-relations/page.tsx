import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';
import { COMPANY_INFO } from '@/lib/corporate-data';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Investor Relations & Corporate Overview',
  description:
    'Statutory corporate foundation, expansion initiatives, and confidential investor desk contact for KonkanArabia Hospitality Group.',
  alternates: { canonical: '/corporate/investor-relations' },
};

export default function InvestorRelationsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Corporate Strategy & Growth"
        title="Investor"
        highlight="Relations"
        description={`Official shareholder & institutional inquiry portal for ${COMPANY_INFO.legalName} (CIN: U55101PN2023PTC225460).`}
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Investor Relations', href: '/corporate/investor-relations' },
        ]}
        actions={[
          { label: 'Corporate Governance', href: '/corporate/governance', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-16 space-y-10">
        <PlaceholderNotice
          variant="legal"
          tag="CONFIDENTIALITY & NON-FABRICATION NOTICE"
          title="No Unverified Financial Metrics Published Online"
          message="KonkanArabia does not publish speculative revenue forecasts, valuation multiples, or unverified financial results on public pages. Qualified institutional investors, land partners, and resort development collaborators may request verified corporate briefs under formal mutual NDA."
        />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Download Corporate Profile Summary (PDF)
            </h2>
            <p className="text-sm text-slate-600">
              Verified overview covering company registrations, regional offices, hospitality pipeline &amp; divisions.
            </p>
          </div>
          <a href="/downloads/KonkanArabia_Company_Profile.pdf" download>
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
              Download PDF Profile
            </Button>
          </a>
        </div>

        <DivisionEnquiryBox
          title="Institutional & Investor Relations Enquiry"
          subtitle="Specify your organization, investment area (Coastal Resort Development, Multi-Unit Franchise, or Strategic Capital), and preferred contact channel."
          travelType="investor-relations"
          defaultDestination="Corporate HQ — Vashi, Navi Mumbai"
          destinationLabel="Organization / Investment Domain *"
          submitLabel="Request Confidential Briefing"
        />

        <div className="text-center">
          <Link href="/certifications">
            <Button variant="link" className="text-[#004e7c] font-semibold">
              Inspect MCA CIN &amp; Statutory Compliance Records →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
