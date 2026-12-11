import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import DocumentsChecklistWidget from '@/components/site/DocumentsChecklistWidget';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Travel Documents Checklist',
  description:
    'Interactive pre-departure document readiness checklist for international (Dubai, Europe, Asia) and domestic (Goa, Konkan, India) travelers.',
  alternates: { canonical: '/holidays/documents-checklist' },
};

export default function TravelDocumentsChecklistPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Pre-Departure Readiness"
        title="Travel Documents"
        highlight="Checklist"
        description="Verify your passport validity, visa prints, resort vouchers, travel insurance, and airport pickup details before departure."
        breadcrumbs={[
          { label: 'Holidays', href: '/holidays' },
          { label: 'Documents Checklist', href: '/holidays/documents-checklist' },
        ]}
        actions={[
          { label: 'Visa Assistance Desk', href: '/holidays/visa-assistance' },
          { label: 'Booking Terms', href: '/booking-terms', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-14 space-y-10">
        <DocumentsChecklistWidget />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Unsure About Specific Entry or Visa Documentation?
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Speak with our Navi Mumbai or Dubai coordination desks prior to ticketing.
            </p>
          </div>
          <Link href="/enquiry/visa-services">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
              Consult Visa Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
