import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Scale, FileText } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { COMPANY_INFO, STATUTORY_REGISTRATIONS } from '@/lib/corporate-data';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Corporate Governance & Compliance',
  description:
    'Statutory licensing, MCA registration, tax governance, and ethical tourism commitments of KonkanArabia Hospitality Group.',
  alternates: { canonical: '/corporate/governance' },
};

export default function CorporateGovernancePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Accountability & Ethics"
        title="Corporate"
        highlight="Governance"
        description={`Transparent statutory registrations, state tourism compliance, and documented policy frameworks governing ${COMPANY_INFO.legalName}.`}
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Governance', href: '/corporate/governance' },
        ]}
        actions={[
          { label: 'View All Certificates', href: '/certifications' },
          { label: 'Board of Directors', href: '/board', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <PlaceholderNotice
          title="Statutory Entity Note"
          message={COMPANY_INFO.legalNameVerificationNote}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
            <ShieldCheck className="h-7 w-7 text-[#0066a1]" />
            <h2 className="text-lg font-serif font-bold text-slate-900">MCA &amp; Tax Registrations</h2>
            <p className="text-sm text-slate-600">
              Active Indian corporate registration (CIN U55101PN2023PTC225460) with PAN, TAN, GSTIN, and Udyam MSME compliance.
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
            <Scale className="h-7 w-7 text-amber-600" />
            <h2 className="text-lg font-serif font-bold text-slate-900">State Tourism Licensing</h2>
            <p className="text-sm text-slate-600">
              Registered with Maharashtra Directorate of Tourism (Reg 21005), Goa Tourism (TRAN011678), and NIDHI Pledge (EGA000031).
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
            <FileText className="h-7 w-7 text-[#0066a1]" />
            <h2 className="text-lg font-serif font-bold text-slate-900">Published Policy Suite</h2>
            <p className="text-sm text-slate-600">
              Documented Privacy, Data Protection, Booking, Cancellation, Refund, and Franchise terms published for transparent governance.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-serif font-bold text-slate-900">
              {STATUTORY_REGISTRATIONS.length} Verified Compliance Identifiers Indexed
            </h3>
            <p className="text-sm text-slate-600">Review supporting certificates and PDFs in the compliance portal.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/certifications">
              <Button className="bg-[#004e7c] text-white rounded-xl font-bold">
                Inspect Certificates
              </Button>
            </Link>
            <Link href="/data-protection">
              <Button variant="outline" className="rounded-xl">
                Data Protection Info
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
