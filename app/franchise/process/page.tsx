import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Franchise Onboarding Process',
  description:
    'Step-by-step approval journey from submitting a KonkanArabia Franchise Enquiry through site assessment, documentation, training, and outlet launch.',
  alternates: { canonical: '/franchise/process' },
};

const STEPS = [
  { step: '01', title: 'Online Enquiry & Reference Issue', desc: 'Submit applicant profile, city/country target, format preference, and available budget tier via our Franchise Application form.' },
  { step: '02', title: 'Initial Screening Call', desc: 'Navi Mumbai Corporate Business Development reviews market fit, operator background, and format availability.' },
  { step: '03', title: 'Location & Site Evaluation', desc: 'Footfall review, kitchen exhaust/utility audit (for culinary formats) or room-key inspection (for hospitality partners).' },
  { step: '04', title: 'Commercial Disclosures & Agreement', desc: 'Formal commercial schedules, brand SOPs, territory scope, and franchise documentation reviewed prior to execution.' },
  { step: '05', title: 'Outlet Fit-Out & Staff Training', desc: 'Kitchen/service workflow guidance, coastal recipe training, and reservation desk onboarding.' },
  { step: '06', title: 'Grand Opening & Ongoing Support', desc: 'Go-live readiness across operations, seasonal promotions, and partner compliance checks.' },
];

export default function FranchiseProcessPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Structured Onboarding"
        title="Franchise"
        highlight="Approval Process"
        description="A transparent 6-step evaluation and launch sequence built around commercial clarity and hospitality quality."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Process', href: '/franchise/process' },
        ]}
        actions={[
          { label: 'Check Eligibility', href: '/franchise/eligibility' },
          { label: 'Track Existing Application', href: '/franchise/track', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.step} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-3">
              <span className="inline-block font-serif text-3xl font-black text-amber-500">
                {s.step}
              </span>
              <h2 className="text-xl font-serif font-bold text-slate-900">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/franchise/apply">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Begin Step 01 — Apply Online
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
