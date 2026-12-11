import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Franchise Eligibility Criteria',
  description:
    'Review general operator background, site readiness, municipal licensing, and hospitality standards for KonkanArabia Franchise applicants.',
  alternates: { canonical: '/franchise/eligibility' },
};

const CRITERIA = [
  'Registered sole proprietorship, partnership, LLP, or private corporate entity able to hold local commercial licenses (FSSAI / GST / Shop & Establishment / Tourism permits as applicable).',
  'Access to owned or long-term leased high-visibility retail, transit, food-court, or coastal hospitality premises.',
  'Dedication to consistent brand SOPs, coastal food hygiene, ingredient integrity, and welcoming customer hospitality.',
  'Sufficient working capital reserve alongside initial outlet fit-out budget.',
  'No conflicting competing restaurant/hospitality exclusivity within the designated micro-territory.',
];

export default function FranchiseEligibilityPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Partner Qualification"
        title="Franchise"
        highlight="Eligibility Criteria"
        description="Foundational operator, compliance, and premises requirements evaluated during KonkanArabia franchise screening."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Eligibility', href: '/franchise/eligibility' },
        ]}
        actions={[
          { label: 'Submit Application', href: '/franchise/apply' },
          { label: 'Investment Models', href: '/franchise/models', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-16 space-y-10">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-5">
          <h2 className="text-2xl font-serif font-bold text-slate-900">
            Core Screening Checklist
          </h2>
          <ul className="space-y-4">
            {CRITERIA.map((item) => (
              <li key={item} className="flex items-start gap-3 text-slate-700 text-sm sm:text-base leading-relaxed">
                <CheckCircle2 className="h-5 w-5 text-[#0066a1] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/franchise/apply">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Proceed to Application Form
            </Button>
          </Link>
          <Link href="/franchise/process">
            <Button variant="outline" className="rounded-xl px-8 h-12">
              Review Onboarding Timeline
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
