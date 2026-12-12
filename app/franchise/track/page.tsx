import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import FranchiseTrackWidget from '@/components/site/FranchiseTrackWidget';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Track Franchise Application',
  description:
    'Check real-time screening status of your submitted KonkanArabia Franchise Application using your Reference ID and applicant email.',
  alternates: { canonical: '/franchise/track' },
};

export default function FranchiseTrackPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Applicant Self-Service"
        title="Franchise"
        highlight="Application Tracker"
        description="Enter your submitted Enquiry Reference ID and registered email address to verify real-time processing status."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Application Tracking', href: '/franchise/track' },
        ]}
        actions={[
          { label: 'Submit New Application', href: '/franchise/apply', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-8">
        <FranchiseTrackWidget />

        <div className="text-center">
          <Link href="/contact-directory">
            <Button variant="link" className="text-[#004e7c] font-semibold">
              Lost your reference ID? Contact Navi Mumbai Business Development →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
