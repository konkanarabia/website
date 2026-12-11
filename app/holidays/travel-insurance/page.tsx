import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, HeartPulse, Briefcase, Plane } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Travel Insurance Information',
  description:
    'Understand key travel insurance coverage categories including overseas medical emergencies, trip delays, Schengen policy mandates, and baggage protection.',
  alternates: { canonical: '/holidays/travel-insurance' },
};

const COVERAGE_PILLARS = [
  {
    title: 'Emergency Medical & Evacuation',
    desc: 'Covers unforeseen hospitalization, outpatient medical attention, and medical evacuation during international trips.',
    icon: HeartPulse,
  },
  {
    title: 'Trip Delays & Cancellations',
    desc: 'Protection against covered flight disruptions, missed connections, and documented emergency trip curtailments.',
    icon: Plane,
  },
  {
    title: 'Baggage & Passport Loss',
    desc: 'Assistance for checked-in baggage delays, lost personal belongings, and emergency passport replacement expenses abroad.',
    icon: Briefcase,
  },
  {
    title: 'Embassy & Schengen Compliance',
    desc: 'Certain destinations (such as Schengen European states) mandate compliant travel medical insurance for visa filing.',
    icon: ShieldCheck,
  },
];

export default function TravelInsurancePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Traveler Protection"
        title="Travel Insurance"
        highlight="Guidance"
        description="Informational overview of essential travel insurance coverage elements to review prior to domestic or international travel."
        breadcrumbs={[
          { label: 'Holidays', href: '/holidays' },
          { label: 'Travel Insurance', href: '/holidays/travel-insurance' },
        ]}
        actions={[
          { label: 'Request Insurance Assistance', href: '/enquiry' },
          { label: 'Documents Checklist', href: '/holidays/documents-checklist', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <PlaceholderNotice
          variant="legal"
          tag="ADVISORY NOTICE — LICENSED INSURER TERMS APPLY"
          title="Informational Overview Only"
          message="KonkanArabia coordinates travel itineraries and can connect guests with licensed travel insurance providers upon request. Specific policy wording, sum-insured limits, exclusions, and pre-existing medical clauses are strictly governed by the issuing insurance underwriter."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COVERAGE_PILLARS.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex items-start gap-4"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
                <item.icon className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-serif font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Need Schengen / UAE Compliant Coverage Guidance?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Mention travel dates and age bracket when submitting your holiday or visa enquiry.
            </p>
          </div>
          <Link href="/enquiry/visa-services">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              Contact Visa &amp; Travel Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
