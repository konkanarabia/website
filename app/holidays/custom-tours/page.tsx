import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import CustomTourBuilder from '@/components/site/CustomTourBuilder';

export const metadata: Metadata = {
  title: 'Custom Tour Builder',
  description:
    'Build a personalized domestic or international tour itinerary choosing travel dates, hotel category, transport, experiences, and budget currency.',
  alternates: { canonical: '/holidays/custom-tours' },
};

export default function CustomToursPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Tailored Itinerary Designer"
        title="Custom Tour"
        highlight="Itinerary Builder"
        description="Configure your preferred pace, resort tier, sightseeing themes, and traveler count—our specialists will reply with an itemized bespoke itinerary."
        breadcrumbs={[
          { label: 'Holidays', href: '/holidays' },
          { label: 'Custom Tour Builder', href: '/holidays/custom-tours' },
        ]}
        imageSrc="/hero/hero-europe.webp"
        actions={[
          { label: 'Browse Ready Packages', href: '/destinations', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-14 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10">
          <CustomTourBuilder />
        </div>
        <div className="text-center text-sm text-slate-500">
          Need immediate assistance? Call Navi Mumbai HQ on{' '}
          <Link href="tel:+919370528517" className="font-bold text-[#004e7c] hover:underline">
            +91-9370528517
          </Link>{' '}
          or UAE Desk on{' '}
          <Link href="tel:+971555995260" className="font-bold text-[#004e7c] hover:underline">
            +971-555995260
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
