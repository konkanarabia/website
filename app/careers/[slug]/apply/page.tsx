import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import JobApplicationForm from '@/components/site/JobApplicationForm';
import { getJobBySlug } from '@/app/actions/careers';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === 'general-application') {
    return {
      title: 'General Talent Application — Careers',
      description: 'Submit your resume for upcoming openings across KonkanArabia Hospitality Group.',
      alternates: { canonical: '/careers/general-application/apply' },
    };
  }

  const job = await getJobBySlug(slug);
  return {
    title: job ? `Apply: ${job.title}` : 'Apply for Position',
    description: 'Submit your online job application and resume to KonkanArabia HR.',
    alternates: { canonical: `/careers/${slug}/apply` },
  };
}

export default async function ApplyForJobPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isGeneral = slug === 'general-application';
  const job = isGeneral ? null : await getJobBySlug(slug);

  const jobTitle = isGeneral
    ? 'General Talent Pool Application'
    : job?.title || 'Open Role Application';

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Online Recruitment Portal"
        title="Apply:"
        highlight={jobTitle}
        description="Complete all required applicant details and attach your CV (.pdf, .doc, or .docx up to 2 MB)."
        breadcrumbs={[
          { label: 'Careers', href: '/careers' },
          { label: jobTitle, href: isGeneral ? '/careers' : `/careers/${slug}` },
          { label: 'Apply', href: `/careers/${slug}/apply` },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6">
          <div className="border-b border-slate-100 pb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                Candidate Application Form
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Position: <strong className="text-[#004e7c]">{jobTitle}</strong>
              </p>
            </div>
            <Link
              href={isGeneral ? '/careers' : `/careers/${slug}`}
              className="inline-flex items-center text-xs font-bold text-[#0066a1] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              {isGeneral ? 'Back to Careers' : 'Review Job Details'}
            </Link>
          </div>

          <JobApplicationForm
            jobSlug={slug}
            jobTitle={jobTitle}
            isInternship={Boolean(job?.isInternship)}
          />
        </div>
      </div>
    </div>
  );
}
