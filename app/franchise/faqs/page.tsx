import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Franchise FAQs',
  description:
    'Common questions regarding KonkanArabia Food Express, Konkan Swad, hospitality branding, onboarding timeline, and territory applications.',
  alternates: { canonical: '/franchise/faqs' },
};

const FRANCHISE_FAQS = [
  {
    q: 'Which brands can entrepreneurs franchise with KonkanArabia Hospitality Group?',
    a: "Depending on your territory and premises, qualified partners may enquire about Mumbai to Malabar Food Express (QSR/Counter & Fine Dine culinary concepts), Suvarna's Konkan Swad kitchen formats, or boutique coastal stay/mobility partnerships.",
  },
  {
    q: 'Does submitting an online application lock a territory?',
    a: 'No. Online enquiries initiate business development screening and commercial evaluation. Territory rights are granted strictly upon signing formal definitive agreements.',
  },
  {
    q: 'Can existing restaurant owners or coastal resorts convert or co-brand?',
    a: 'Yes. Existing kitchen operators and 10+ key resort properties may submit premises details for conversion or co-branding assessment.',
  },
  {
    q: 'Does KonkanArabia support kitchen SOPs and initial menu training?',
    a: 'Yes. Culinary standardization, recipe preparation guidance, and launch support form part of the onboarding package detailed during proposal discussions.',
  },
  {
    q: 'How do I check the status of my submitted franchise enquiry?',
    a: 'Save the Application Reference ID displayed upon form submission and visit the Track Application page alongside your registered applicant email.',
  },
];

export default function FranchiseFaqsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Franchise Desk Answers"
        title="Franchise"
        highlight="Frequently Asked Questions"
        description="Clear answers on brand formats, qualification, SOP training, and application tracking."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'FAQs', href: '/franchise/faqs' },
        ]}
        actions={[
          { label: 'Apply for Franchise', href: '/franchise/apply' },
          { label: 'Franchise Terms', href: '/franchise-terms', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-16 space-y-6">
        {FRANCHISE_FAQS.map((item) => (
          <div
            key={item.q}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-2"
          >
            <h2 className="text-lg font-serif font-bold text-slate-900">{item.q}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}

        <div className="pt-4 text-center">
          <Link href="/franchise/track">
            <Button variant="outline" className="rounded-xl px-6 h-11 font-semibold">
              Track Existing Franchise Application
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
