import type { Metadata } from 'next';
import Link from 'next/link';
import { FileCheck2, ExternalLink, Download, ShieldCheck } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import CertificateShowcase from '@/app/components/certificate-showcase';
import { COMPANY_INFO } from '@/lib/corporate-data';
import { getSiteContentSection } from '@/lib/site-content';
import type { StatutoryRegData } from '@/lib/site-content-defaults';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Certifications & Licenses',
  description:
    'Inspect verified statutory licenses, tourism registrations, MCA Incorporation (CIN U55101PN2023PTC225460), MSME Udyam, MTDC, Goa Tourism, and NIDHI credentials of KonkanArabia Hospitality Group.',
  alternates: { canonical: '/certifications' },
};

export default async function CertificationsPage() {
  const registrations = await getSiteContentSection<StatutoryRegData[]>('statutoryRegistrations');
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Regulatory Compliance"
        title="Certifications &"
        highlight="Official Licenses"
        description="Verified statutory registrations, corporate tax identifiers, and state & national tourism licenses empowering transparent travel and hospitality operations."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Certifications & Licenses', href: '/certifications' },
        ]}
        actions={[
          { label: 'Contact Corporate Desk', href: '/contact' },
          { label: 'B2B Partnerships', href: '/partners', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  Corporate & Tourism Registration Summary
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Official identifiers for {COMPANY_INFO.legalName}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href="/logo/KonkanArabia-New-Logo.webp" download>
                <Button variant="outline" className="rounded-xl border-slate-300 text-slate-700 font-semibold">
                  <Download className="h-4 w-4 mr-2" />
                  Brand Logo (WEBP)
                </Button>
              </a>
              <a href="/downloads/KonkanArabia_Company_Profile.pdf" download>
                <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c] font-semibold">
                  <Download className="h-4 w-4 mr-2" />
                  Company Profile PDF
                </Button>
              </a>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {registrations.map((reg) => (
              <div
                key={reg.label}
                className="px-6 sm:px-8 py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-slate-50/70 transition-colors"
              >
                <div className="md:col-span-4 font-semibold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>{reg.label}</span>
                </div>
                <div className="md:col-span-4 font-mono font-bold text-[#004e7c] text-sm sm:text-base md:whitespace-nowrap break-words">
                  {reg.value}
                </div>
                <div className="md:col-span-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
                  <div>
                    <p>{reg.authority}</p>
                    {'note' in reg && reg.note && (
                      <p className="text-xs text-amber-700 font-medium mt-0.5">{reg.note}</p>
                    )}
                  </div>
                  {'documentUrl' in reg && reg.documentUrl && (
                    <a
                      href={reg.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0066a1] hover:underline shrink-0"
                    >
                      <span>View File</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Existing interactive certificate carousel + PDF viewer */}
      <CertificateShowcase />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl pb-16">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-serif font-bold text-slate-900">
              Require Verified Trade or Procurement Credentials?
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Government GeM buyers, corporate travel desks, and B2B partners can request certified copies directly through our Corporate HQ.
            </p>
          </div>
          <Link href="/contact">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6">
              Contact Compliance Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
