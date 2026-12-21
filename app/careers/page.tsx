import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Briefcase, Heart, MapPin } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import CareersExplorer from '@/components/site/CareersExplorer';
import { getOpenJobs } from '@/app/actions/careers';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Careers & Job Openings',
  description:
    'Explore career opportunities across KonkanArabia Hospitality Group—holiday travel consulting, PedneCar Goa fleet logistics, resorts, and culinary venues.',
  alternates: { canonical: '/careers' },
};

export default async function CareersPage() {
  const { jobs, hasLiveDatabaseJobs } = await getOpenJobs();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Grow With KonkanArabia"
        title="Careers &"
        highlight="Open Positions"
        description="Build your hospitality, tourism, fleet, or corporate career bridging Maharashtra’s Konkan coast, Goa, Navi Mumbai, Dubai, and European partnerships."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Careers', href: '/careers' },
        ]}
        actions={[
          { label: 'General Application', href: '/careers/general-application/apply' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Multi-Region Exposure',
              desc: 'Work across Navi Mumbai Corporate HQ, Mapusa Goa fleet operations, Malvan coastal properties, and Dubai tourism channels.',
              icon: MapPin,
            },
            {
              title: 'Hospitality-First Ethos',
              desc: 'Backed by registered state & national tourism credentials including NIDHI Pledge EGA000031.',
              icon: Heart,
            },
            {
              title: 'Clear Growth Across Divisions',
              desc: 'Grow from travel consulting and operations into resort hospitality, corporate MICE, and franchise support.',
              icon: Award,
            },
          ].map((perk) => (
            <div
              key={perk.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center">
                <perk.icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text={perk.title} /></h2>
              <p className="text-sm text-slate-600 leading-relaxed"><TranslatedText text={perk.desc} /></p>
            </div>
          ))}
        </div>

        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                <Briefcase className="h-3.5 w-3.5" />
                <TranslatedText text="Recruitment Explorer" />
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1">
                <TranslatedText text="Explore Openings by Department & Location" />
              </h2>
            </div>
          </div>

          <CareersExplorer jobs={jobs} hasLiveDatabaseJobs={hasLiveDatabaseJobs} />
        </section>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl font-serif font-bold">
              <TranslatedText text="Don't See a Specific Vacancy Matching Your Profile?" />
            </h2>
            <p className="text-sm sm:text-base text-slate-200">
              <TranslatedText text="Send us your resume for upcoming resort openings (including Resort SuvarnKonkan Palace 2027), tour operations, or chauffeur roles." />
            </p>
          </div>
          <Link href="/careers/general-application/apply" className="shrink-0">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6 h-12">
              <TranslatedText text="Submit General Resume" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
