import Link from 'next/link';
import { Scale, ShieldCheck, Building2, Mail, Phone } from 'lucide-react';
import PageBanner from './PageBanner';
import PlaceholderNotice from './PlaceholderNotice';
import { COMPANY_INFO, LEGAL_POLICIES, OFFICE_LOCATIONS } from '@/lib/corporate-data';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalDocumentLayoutProps {
  slug: string;
  title: string;
  description: string;
  sections: LegalSection[];
}

export default function LegalDocumentLayout({
  slug,
  title,
  description,
  sections,
}: LegalDocumentLayoutProps) {
  const corporateHq = OFFICE_LOCATIONS[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Legal & Compliance"
        title={title}
        description={description}
        breadcrumbs={[{ label: 'Legal & Policies', href: '/privacy-policy' }, { label: title, href: `/${slug}` }]}
        imageSrc="/hero/about-hero.webp"
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-12 md:py-16">
        <div className="mb-8">
          <PlaceholderNotice
            variant="legal"
            tag="COMPANY LEGAL REVIEW REQUIRED"
            title="Standard Compliance Template — Requires Counsel Sign-Off"
            message={`This ${title} document has been structured for KonkanArabia Hospitality Group using verified registration and contact records (${COMPANY_INFO.legalName}, CIN U55101PN2023PTC225460). Final clauses, statutory opt-outs, jurisdiction terms, and commercial refund timelines should be reviewed and approved by the company's legal counsel before enforceable commercial reliance. ${COMPANY_INFO.legalNameVerificationNote}`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Policy Content */}
          <article className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100 text-xs sm:text-sm text-slate-500">
              <div className="inline-flex items-center gap-2 font-semibold text-[#004e7c]">
                <Scale className="h-4 w-4 text-amber-600" />
                <span>Document Reference: KA-POL-{slug.toUpperCase()}</span>
              </div>
              <span>Status: Draft Policy Template for Company Review</span>
            </div>

            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="space-y-3 scroll-mt-24">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  {index + 1}. {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="pt-6 border-t border-slate-100 rounded-2xl bg-slate-50 p-5 sm:p-6 space-y-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#0066a1]" />
                Grievance & Compliance Desk
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {COMPANY_INFO.legalName} — {corporateHq.address}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-sm font-medium text-[#004e7c]">
                <a
                  href={`mailto:${COMPANY_INFO.emails.primary}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#D9411A]"
                >
                  <Mail className="h-4 w-4" />
                  {COMPANY_INFO.emails.primary}
                </a>
                <a
                  href={`tel:${COMPANY_INFO.phones.indiaPrimary}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#D9411A]"
                >
                  <Phone className="h-4 w-4" />
                  {COMPANY_INFO.phones.indiaPrimary}
                </a>
              </div>
            </div>
          </article>

          {/* Policy Navigation Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <ShieldCheck className="h-5 w-5 text-[#0066a1]" />
                <h2 className="text-lg font-serif font-bold text-slate-900">
                  Policies & Legal Center
                </h2>
              </div>
              <nav aria-label="Legal policies menu">
                <ul className="space-y-1.5">
                  {LEGAL_POLICIES.map((item) => {
                    const active = item.slug === slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/${item.slug}`}
                          className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#004e7c] text-white font-semibold'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-[#004e7c]'
                          }`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
                <Link
                  href="/certifications"
                  className="block text-sm font-semibold text-[#0066a1] hover:underline"
                >
                  View Official Certifications →
                </Link>
                <Link
                  href="/contact-directory"
                  className="block text-sm font-semibold text-[#0066a1] hover:underline"
                >
                  Open Contact Directory →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
