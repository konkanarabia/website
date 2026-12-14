import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Code2,
  Cpu,
  Globe,
  LayoutDashboard,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Software Design, App, Portals & Development',
  description:
    'In-house software design, responsive web & mobile applications, multi-role enterprise portals, booking automation, and AI travel concierge systems by KonkanArabia Digital.',
  alternates: { canonical: '/digital-solutions' },
};

const CAPABILITIES = [
  {
    title: 'Multi-Role Portals & Dashboards',
    description:
      'Production-grade customer, employee, partner, and administration portals featuring role-based authentication, bookings, invoices, attendance, and document workflows.',
    highlights: ['Role-Based Access Control', 'Document & Resume Uploads', 'Audit Trails & Analytics'],
    icon: LayoutDashboard,
  },
  {
    title: 'Software Design & Responsive Web Apps',
    description:
      'Fast, SEO-structured web platforms engineered with Next.js, TypeScript, and mobile-first interfaces designed for tourism, hospitality stays, and culinary brands.',
    highlights: ['SEO & Schema.org Markup', 'Accessible UI Architecture', 'Cloud Media Optimization'],
    icon: Globe,
  },
  {
    title: 'Booking Engines & Fleet Tools',
    description:
      'Custom operational tools including airport transfer calculators, dynamic package catalogs, automated enquiry routing, and partner onboarding applications.',
    highlights: ['Interactive Fare Calculators', 'Automated Email Workflows', 'Lead Spam Filtering'],
    icon: Smartphone,
  },
  {
    title: 'AI Concierge & Workflow Automation',
    description:
      'Conversational guest assistants, structured itinerary assistance, multi-currency localization, and real-time operational notifications.',
    highlights: ['Gemini AI Integration', 'Multi-Currency & i18n', 'Instant Alert Dispatch'],
    icon: Bot,
  },
] as const;

export default function DigitalSolutionsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Joint Ventures & Technology Division"
        title="Software Design, App, Portals &"
        highlight="Development"
        description="End-to-end digital architecture powering KonkanArabia’s hospitality divisions alongside collaborative software, portal, and application builds."
        breadcrumbs={[
          { label: 'Joint Ventures', href: '/partners' },
          { label: 'Software & Portals', href: '/digital-solutions' },
        ]}
        actions={[
          { label: 'Start a Project Enquiry', href: '/contact' },
          { label: 'Meet Technical Director', href: '/team/manthan-ankolekar', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 space-y-4"
              >
                <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-serif font-bold text-slate-900">{cap.title}</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {cap.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {cap.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#004e7c]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#004e7c]">
              <Code2 className="h-3.5 w-3.5" />
              Technology &amp; Creative Direction
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Built In-House Across Customer, Partner, Employee &amp; Admin Workflows
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Led by Technical &amp; Creative Director{' '}
              <Link href="/team/manthan-ankolekar" className="font-bold text-[#004e7c] hover:underline">
                Manthan Ankolekar
              </Link>
              , our technology practice designs and maintains the unified KonkanArabia digital
              ecosystem—integrating Next.js server architecture, cloud media delivery, transactional
              workflows, and role-segmented enterprise portals.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-amber-600" />
                Next.js · TypeScript · MongoDB
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Signed Cookie Auth &amp; CSP Hardening
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <Link href="/contact">
              <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl py-6">
                Discuss Collaboration
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link href="/portal/login">
              <Button
                variant="outline"
                className="w-full border-slate-300 text-slate-700 font-semibold rounded-xl"
              >
                Explore Customer Portal
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
