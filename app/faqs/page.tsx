import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import FaqExplorer from '@/components/site/FaqExplorer';
import { getSiteContentSection } from '@/lib/site-content';
import type { FaqItemData } from '@/lib/site-content-defaults';
import { jsonLd } from '@/lib/json-ld';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Find clear answers about KonkanArabia holiday packages, PedneCar Goa taxis, airport transfers, resort stays, Dubai visas, and franchise enquiries.',
  alternates: { canonical: '/faqs' },
};

export default async function FaqsPage() {
  const faqEntries = await getSiteContentSection<FaqItemData[]>('faqs');
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqEntries.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
      />
      <PageBanner
        badge="Travel & Hospitality Help"
        title="Frequently Asked"
        highlight="Questions"
        description="Search answers across all KonkanArabia Hospitality Group divisions—from customized holiday packages and PedneCar Goa taxis to hotel bookings and visas."
        breadcrumbs={[
          { label: 'Resources', href: '/faqs' },
          { label: 'FAQs', href: '/faqs' },
        ]}
        actions={[
          { label: 'Ask Our Travel Experts', href: '/contact' },
          { label: 'Cancellation & Refund Policies', href: '/refund-policy', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14 space-y-12">
        <FaqExplorer entries={faqEntries} />

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold">
              <TranslatedText text="Still have questions about an upcoming trip?" />
            </h2>
            <p className="text-sm text-slate-200">
              <TranslatedText text="Reach our Vashi, Goa, or Dubai specialists or submit an itemized quote request." />
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/enquiry">
              <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                <TranslatedText text="Get a Quote" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-xl">
                <TranslatedText text="Contact Offices" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
