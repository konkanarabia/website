import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Download, FileText, Mail, Award, ShieldCheck } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { COMPANY_INFO } from '@/lib/corporate-data';
import { getPublishedPostsByType } from '@/lib/public-cms';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { Button } from '@/components/ui/button';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Press & Media',
  description:
    'Access official KonkanArabia Hospitality Group media kit materials, corporate profile PDF, verified boilerplate statements, brand marks, and press contact.',
  alternates: { canonical: '/press' },
};

export default async function PressPage() {
  const pressReleases = await getPublishedPostsByType('press');

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Media Relations"
        title="Press &"
        highlight="Media Kit"
        description="Verified brand descriptions, downloadable official Company Profile PDF, statutory credentials, and media desk contacts for journalists and hospitality publications."
        breadcrumbs={[
          { label: 'Resources', href: '/press' },
          { label: 'Press & Media', href: '/press' },
        ]}
        actions={[
          { label: 'Download Company Profile PDF', href: '/downloads/KonkanArabia_Company_Profile.pdf' },
          { label: 'View Official Certifications', href: '/certifications', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
              Official Corporate Boilerplate
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              About KonkanArabia Hospitality Group
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.legalName} (CIN: U55101PN2023PTC225460) is an integrated hospitality, tourism, fleet mobility, and coastal culinary group bridging India’s Konkan coastline with Dubai (UAE) and strategic European partners. Operating across holiday curation, Goa tourist transport under PedneCar, managed coastal resorts, corporate & destination event planning, visa support, and Mumbai to Malabar Food Express franchise formats, the group holds statutory registrations under MCA India, MSME Udyam, Maharashtra Tourism, Goa Tourism, and the Ministry of Tourism NIDHI pledge.
            </p>
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
              <a href="/downloads/KonkanArabia_Company_Profile.pdf" download>
                <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                  <Download className="h-4 w-4 mr-2" />
                  Download Full Company Profile (PDF)
                </Button>
              </a>
              <Link href="/news">
                <Button variant="outline" className="rounded-xl border-slate-300 text-slate-800 font-semibold">
                  Recent Announcements
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-serif font-bold text-slate-900">
                Authorized Brand Assets
              </h3>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-6 flex items-center justify-center">
                <Image
                  src="/logo/KonkanArabia-New-Logo.webp"
                  alt="KonkanArabia Official Wordmark and Crest"
                  width={180}
                  height={180}
                  className="object-contain"
                />
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                For editorial use in approved features covering KonkanArabia properties, PedneCar, or tourism partnerships. Do not alter crest proportions or colors.
              </p>
            </div>
            <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
              <a
                href="/logo/KonkanArabia-New-Logo.webp"
                download
                className="inline-flex items-center gap-2 font-bold text-[#0066a1] hover:underline"
              >
                <FileText className="h-4 w-4" />
                Download Primary Logo (WEBP)
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-2">
            <ShieldCheck className="h-6 w-6 text-[#0066a1]" />
            <h3 className="font-bold text-slate-900">Official Tourism Documents</h3>
            <p className="text-sm text-slate-600">
              Download public MTDC (Maharashtra) & MSME Udyam PDFs via our regulatory page.
            </p>
            <Link href="/certifications" className="inline-block text-xs font-bold text-[#0066a1] hover:underline pt-1">
              Open Certifications →
            </Link>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-2">
            <Award className="h-6 w-6 text-amber-600" />
            <h3 className="font-bold text-slate-900">Visual Press Gallery</h3>
            <p className="text-sm text-slate-600">
              Browse verified resort, destination, food express, and fleet photography.
            </p>
            <Link href="/gallery" className="inline-block text-xs font-bold text-[#0066a1] hover:underline pt-1">
              Browse Gallery →
            </Link>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-2">
            <Mail className="h-6 w-6 text-[#0066a1]" />
            <h3 className="font-bold text-slate-900">Media & Press Contact</h3>
            <p className="text-sm text-slate-600 break-all">
              {COMPANY_INFO.emails.primary} • {COMPANY_INFO.phones.indiaPrimary}
            </p>
            <Link href="/contact" className="inline-block text-xs font-bold text-[#0066a1] hover:underline pt-1">
              Send Media Inquiry →
            </Link>
          </div>
        </div>

        {pressReleases.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Published Press Bulletins
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pressReleases.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-700">
                    <span>{item.category}</span>
                    {item.publishedAt && <span className="text-slate-400">{item.publishedAt}</span>}
                  </div>
                  <h3 className="text-xl font-serif font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.excerpt}</p>
                  {item.contentHtml ? (
                    <details className="pt-1">
                      <summary className="text-xs font-bold text-[#0066a1] cursor-pointer">
                        Read Release
                      </summary>
                      <div
                        className="prose prose-sm max-w-none text-slate-700 mt-2 pt-2 border-t border-slate-100"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(item.contentHtml) }}
                      />
                    </details>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        )}

        <PlaceholderNotice
          title="Press Coverage Archive Notice"
          message="Third-party magazine features, television clips, and verified external media citations will be added only with authentic publication links confirmed by KonkanArabia management."
        />
      </div>
    </div>
  );
}
