import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ChefHat, Compass, Users } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Franchise Training & Partner Support',
  description:
    'Learn how KonkanArabia supports franchise operators with culinary SOPs, onboarding training, brand guidelines, and digital partner coordination.',
  alternates: { canonical: '/franchise/support' },
};

const SUPPORT_PILLARS = [
  {
    title: 'Kitchen & Culinary Recipe SOPs',
    desc: 'Standardized coastal preparation sheets, spice ratios, hygiene controls, and portion consistency frameworks.',
    icon: ChefHat,
  },
  {
    title: 'Pre-Launch Staff Onboarding',
    desc: 'Practical service training for front-of-house hospitality hosts, kitchen prep leads, and billing teams.',
    icon: Users,
  },
  {
    title: 'Operations Manual & Quality Playbook',
    desc: 'Comprehensive vendor sourcing guidance, inventory par templates, and guest feedback workflows.',
    icon: BookOpen,
  },
  {
    title: 'Group Marketing & Cross-Promotion',
    desc: 'Inclusion across KonkanArabia group websites, destination guides, and holiday traveler touchpoints.',
    icon: Compass,
  },
];

export default function FranchiseSupportPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Operator Enablement"
        title="Franchise Training &"
        highlight="Operational Support"
        description="Structured culinary, hospitality, SOP, and marketing support accompanying qualified KonkanArabia franchise launches."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Training & Support', href: '/franchise/support' },
        ]}
        actions={[
          { label: 'Franchise Models', href: '/franchise/models' },
          { label: 'Apply Now', href: '/franchise/apply', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SUPPORT_PILLARS.map((item) => (
            <div key={item.title} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex items-start gap-4">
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
            <h2 className="text-2xl font-serif font-bold">Partner Portal Rollout &amp; Application Desk</h2>
            <p className="text-sm text-slate-200 mt-1">
              Submit your inquiry online or track an existing franchise evaluation in real time.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/franchise/apply">
              <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                Apply Online
              </Button>
            </Link>
            <Link href="/franchise/track">
              <Button variant="secondary" className="bg-white/10 text-white border border-white/25 rounded-xl">
                Track Status
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
