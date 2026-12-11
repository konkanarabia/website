import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Briefcase, CheckCircle2, Clock, MapPin } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { getJobBySlug } from '@/app/actions/careers';
import { Button } from '@/components/ui/button';
import { jsonLd } from '@/lib/json-ld';
import { COMPANY_INFO, SITE_BASE_URL } from '@/lib/corporate-data';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: 'Position Not Found' };

  return {
    title: `${job.title} — Careers`,
    description: job.description.slice(0, 155),
    alternates: { canonical: `/careers/${job.slug}` },
  };
}

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  // Phase 11 Requirement: Emit JobPosting Schema.org ONLY for real verified live vacancies
  const shouldEmitJobPostingSchema = job.isVerifiedLive && job.status === 'open';
  const jobPostingSchema = shouldEmitJobPostingSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description,
        datePosted: job.createdAt || new Date().toISOString().split('T')[0],
        employmentType: job.employmentType.toUpperCase().replace('-', '_'),
        hiringOrganization: {
          '@type': 'Organization',
          name: COMPANY_INFO.legalName,
          sameAs: SITE_BASE_URL,
          logo: `${SITE_BASE_URL}/logo/KonkanArabia-New-Logo.webp`,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: job.location,
            addressCountry: 'IN',
          },
        },
      }
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {jobPostingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(jobPostingSchema) }}
        />
      )}

      <PageBanner
        badge={`${job.department} • ${job.employmentType}`}
        title={job.title}
        description={`${job.location} • ${job.experienceLevel}`}
        breadcrumbs={[
          { label: 'Careers', href: '/careers' },
          { label: job.title, href: `/careers/${job.slug}` },
        ]}
        actions={[
          { label: 'Apply for This Position', href: `/careers/${job.slug}/apply` },
          { label: 'All Open Positions', href: '/careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-14 space-y-8">
        {!shouldEmitJobPostingSchema && (
          <PlaceholderNotice
            title="Sample Role Template Notice"
            message="This listing is an editable role template or draft awaiting live verification by HR. General applications remain welcome via the online application form."
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-8">
            <section className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-slate-900">
                Role Overview
              </h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </section>

            {job.responsibilities.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xl font-serif font-bold text-slate-900">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2.5">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-sm sm:text-base">
                      <CheckCircle2 className="h-4 w-4 text-[#0066a1] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {job.requirements.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xl font-serif font-bold text-slate-900">
                  Requirements &amp; Qualifications
                </h2>
                <ul className="space-y-2.5">
                  {job.requirements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-sm sm:text-base">
                      <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-5 sticky top-24">
              <h3 className="text-lg font-serif font-bold text-slate-900 border-b border-slate-100 pb-3">
                Position Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5 text-slate-600">
                  <Briefcase className="h-4 w-4 text-[#0066a1] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Department</p>
                    <p>{job.department}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-slate-600">
                  <MapPin className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Location</p>
                    <p>{job.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-slate-600">
                  <Clock className="h-4 w-4 text-[#0066a1] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Type &amp; Experience</p>
                    <p>
                      {job.employmentType} • {job.experienceLevel}
                    </p>
                  </div>
                </div>
                {job.salaryRange && (
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/70">
                    <p className="text-xs font-bold text-slate-500 uppercase">Compensation</p>
                    <p className="font-bold text-[#004e7c]">{job.salaryRange}</p>
                  </div>
                )}
              </div>
              <Link href={`/careers/${job.slug}/apply`} className="block">
                <Button className="w-full bg-gradient-to-r from-[#D9411A] to-[#BF840E] hover:from-[#b93514] hover:to-[#9c6a0b] text-white font-bold h-12 rounded-xl">
                  Apply With Resume
                </Button>
              </Link>
              <Link href="/careers" className="inline-flex items-center text-xs font-bold text-[#0066a1] hover:underline">
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                Back to All Openings
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
