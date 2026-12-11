import type { Metadata } from 'next';
import Link from 'next/link';
import { GraduationCap, Compass, Clock, Building2 } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import JobApplicationForm from '@/components/site/JobApplicationForm';
import { getOpenJobs } from '@/app/actions/careers';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Internship Opportunities',
  description:
    'Hospitality, Tourism Management, PedneCar Operations, and Business Development internships at KonkanArabia Hospitality Group.',
  alternates: { canonical: '/careers/internships' },
};

export default async function InternshipsPage() {
  const { jobs, hasLiveDatabaseJobs } = await getOpenJobs({ internshipsOnly: true });

  const tracks = [
    {
      title: 'Holiday & Destination Planning Intern',
      desc: 'Assist tour consultants with domestic Konkan/Goa & Dubai itinerary building, vendor coordination, and travel checklists.',
      icon: Compass,
    },
    {
      title: 'Hotel & Resort Front-Office Trainee',
      desc: 'Support guest arrivals, resort activities coordination, and hospitality quality workflows.',
      icon: Building2,
    },
    {
      title: 'Tourism Operations & Marketing Intern',
      desc: 'Learn partner communications, digital catalog publishing, and corporate/B2B engagement workflows.',
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Students & Recent Graduates"
        title="Internship &"
        highlight="Trainee Programs"
        description="Structured practical exposure across travel consulting, hotel operations, destination event support, and business management."
        breadcrumbs={[
          { label: 'Careers', href: '/careers' },
          { label: 'Internships', href: '/careers/internships' },
        ]}
        actions={[
          { label: 'All Job Openings', href: '/careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tracks.map((track) => (
            <div
              key={track.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                <track.icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-serif font-bold text-slate-900">{track.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{track.desc}</p>
            </div>
          ))}
        </div>

        {!hasLiveDatabaseJobs && (
          <PlaceholderNotice
            title="Internship Intake Information"
            message="Active internship slots are coordinated seasonally by Navi Mumbai HR & Goa/Konkan property teams. No fixed stipend or guaranteed placement quota is fabricated here—submit your resume below and HR will contact shortlisted students."
          />
        )}

        {jobs.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-[#0066a1]" />
              Current Internship Listings
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.slug}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-amber-700">{job.department} • {job.location}</p>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">{job.title}</h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{job.description}</p>
                  </div>
                  <Link
                    href={`/careers/${job.slug}`}
                    className="text-sm font-bold text-[#0066a1] hover:underline shrink-0"
                  >
                    View Track Details →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Apply for an Internship
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Mention your academic institution, preferred city (Navi Mumbai, Goa, or Konkan), and available internship dates.
            </p>
          </div>
          <JobApplicationForm
            jobSlug="hospitality-operations-internship"
            jobTitle="Hospitality & Tourism Internship Program"
            isInternship={true}
          />
        </section>
      </div>
    </div>
  );
}
