import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import JobApplicationForm from '@/components/site/JobApplicationForm';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Driver & Fleet Careers — PedneCar Goa',
  description:
    'Apply to join PedneCar’s uniformed tourist chauffeur and dispatch operations team in Mapusa, Goa and coastal Maharashtra.',
  alternates: { canonical: '/pednecar/driver-careers' },
};

export default function DriverCareersPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Chauffeur & Dispatch Recruitment"
        title="PedneCar"
        highlight="Driver Careers"
        description="Experienced, courteous commercial-licensed drivers and fleet coordinators are invited to apply with our Mapusa, Goa Head Office."
        breadcrumbs={[
          { label: 'PedneCar Goa Fleet', href: '/pednecar' },
          { label: 'Driver Careers', href: '/pednecar/driver-careers' },
        ]}
        imageSrc="/vehicles/pednecar-wood-plaque.jpg"
        actions={[
          { label: 'All Group Careers', href: '/careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                Apply for Chauffeur / Dispatch Roster
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Commercial Driving License / Badge verification required during in-person onboarding in Goa.
              </p>
            </div>
            <Link href="/pednecar/fleet-partner">
              <Button variant="outline" size="sm" className="rounded-xl">
                Own a Vehicle Instead?
              </Button>
            </Link>
          </div>

          <JobApplicationForm
            jobSlug="goa-fleet-coordinator-chauffeur-relations"
            jobTitle="PedneCar Tourist Chauffeur & Fleet Operations"
            isInternship={false}
          />
        </div>
      </div>
    </div>
  );
}
