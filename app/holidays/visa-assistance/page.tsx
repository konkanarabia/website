import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';
import { getVisas } from '@/app/actions/visas';
import { imageOrFallback } from '@/lib/images';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Visa Assistance & Travel Documentation',
  description:
    'Dubai UAE visas and international tourist & business visa filing guidance supported by KonkanArabia Mumbai & Dubai teams.',
  alternates: { canonical: '/holidays/visa-assistance' },
};

export default async function HolidaysVisaAssistancePage() {
  const visas: any[] = await getVisas();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Cross-Border Documentation"
        title="Visa"
        highlight="Assistance Desk"
        description="Structured visa filing preparation, cover-letter review, and appointment guidance across UAE, Southeast Asia, and Schengen hubs."
        breadcrumbs={[
          { label: 'Holidays', href: '/holidays' },
          { label: 'Visa Assistance', href: '/holidays/visa-assistance' },
        ]}
        imageSrc="/services/Visa Services.webp"
        actions={[
          { label: 'Apply / Visa Enquiry', href: '/enquiry/visa-services' },
          { label: 'View All Visa Categories', href: '/visas', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            'UAE / Dubai Tourist & Express e-Visa Coordination',
            'Detailed Document Audit Prior to Embassy Appointment',
            'Hotel & Flight Itinerary Alignment for Visa Files',
          ].map((point) => (
            <div
              key={point}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 flex items-start gap-3"
            >
              <CheckCircle2 className="h-5 w-5 text-[#0066a1] shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-slate-800">{point}</p>
            </div>
          ))}
        </div>

        <section className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Active Visa Categories ({visas.length})
            </h2>
            <Link href="/holidays/documents-checklist">
              <Button variant="outline" className="rounded-xl">
                <FileText className="h-4 w-4 mr-2" />
                Open Pre-Travel Checklist
              </Button>
            </Link>
          </div>

          {visas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visas.map((v) => (
                <article
                  key={v.id || v._id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full bg-slate-100">
                      <Image
                        src={imageOrFallback(v.image)}
                        alt={v.name || 'Visa category'}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <h3 className="text-xl font-serif font-bold text-slate-900">{v.name}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2">{v.description}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link href={`/visas/${v.id}`}>
                      <Button size="sm" variant="outline" className="rounded-xl">
                        Requirements
                      </Button>
                    </Link>
                    <Link href="/enquiry/visa-services">
                      <Button size="sm" className="bg-[#004e7c] text-white rounded-xl">
                        Apply <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-serif font-bold text-slate-900">
                  Submit Direct Visa Enquiry
                </h3>
                <p className="text-sm text-slate-600">
                  Our Mumbai and Dubai teams advise on tourist, business, and family visit visas worldwide.
                </p>
              </div>
              <Link href="/enquiry/visa-services">
                <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
                  Start Visa Enquiry
                </Button>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
