import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Newspaper } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { VERIFIED_NEWS_UPDATES } from '@/lib/corporate-data';
import { getPublishedPostsByType } from '@/lib/public-cms';
import { sanitizeRichHtml } from '@/lib/sanitize';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Travel Journal, News & Updates',
  description:
    'Travel guides, Konkan & Goa trip planning resources, official group news updates, and coastal culinary heritage highlights from KonkanArabia Hospitality Group.',
  alternates: { canonical: '/blog' },
};

const EDITORIAL_GUIDES = [
  {
    category: 'Coastal Travel Guide',
    title: 'Exploring Malvan, Devbag & the Untouched Konkan Coastline',
    excerpt:
      'From coastal forts and calm Tarkarli–Devbag waters to authentic Malvani hospitality, plan your coastal stay with verified resort and transfer options.',
    image: '/destinations/domestic/Konkan.webp',
    href: '/destinations',
    linkLabel: 'Browse Domestic Destinations',
  },
  {
    category: 'Mobility & Transfers',
    title: 'Navigating North & South Goa: MOPA & Dabolim Transfers via PedneCar',
    excerpt:
      'Understand airport arrival options, chauffeur-driven Toyota Rumion 7-seater MUVs, and yellow-plate Goa sightseeing routes.',
    image: '/vehicles/pednecar-toyota-rumion.jpg',
    href: '/pednecar',
    linkLabel: 'Explore PedneCar Goa Fleet',
  },
  {
    category: 'UAE & International',
    title: 'Bridging India & Dubai: Holiday Packaging & Visa Readiness',
    excerpt:
      'How coordinated offices in Vashi (Navi Mumbai) and Al Barsha 1 (Dubai) streamline curated Dubai group, family, and corporate travel.',
    image: '/destinations/international/Dubai-1.webp',
    href: '/visas',
    linkLabel: 'View Visa Services',
  },
  {
    category: 'Culinary Heritage',
    title: 'From Mumbai CST to Malabar: The Culinary Inspiration Behind Our Franchise',
    excerpt:
      'Discover how West Coast rail & maritime flavors unite across Mumbai to Malabar Food Express and Konkan Swad concepts.',
    image: '/services/franchise/mumbai-to-malabar-food-express-journey-t.webp',
    href: '/franchise',
    linkLabel: 'Explore Culinary Franchise',
  },
];

export default async function BlogPage() {
  const cmsPosts = await getPublishedPostsByType('blog');

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Insights & Destination Notes"
        title="KonkanArabia"
        highlight="Travel Journal"
        description="Destination inspiration, coastal travel briefs, Goa mobility tips, and hospitality insights curated across our active India, Dubai, and European operations."
        breadcrumbs={[
          { label: 'Resources', href: '/blog' },
          { label: 'Blog', href: '/blog' },
        ]}
        actions={[
          { label: 'Plan a Holiday Package', href: '/enquiry' },
          { label: 'Company Gallery', href: '/gallery', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        {cmsPosts.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Latest Editorial Dispatches
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {cmsPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col"
                >
                  {post.imageUrl ? (
                    <div className="relative h-56 w-full bg-slate-100">
                      <Image
                        src={post.imageUrl}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                      <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-xs">
                        {post.category}
                      </span>
                    </div>
                  ) : null}
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      {post.publishedAt && (
                        <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                          {post.publishedAt}
                        </p>
                      )}
                      <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                        {post.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {post.excerpt}
                      </p>
                      {post.contentHtml ? (
                        <details className="pt-2">
                          <summary className="text-xs font-bold text-[#0066a1] cursor-pointer hover:text-[#D9411A]">
                            Read Full Article
                          </summary>
                          <div
                            className="prose prose-sm max-w-none text-slate-700 mt-3 pt-3 border-t border-slate-100"
                            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(post.contentHtml) }}
                          />
                        </details>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {EDITORIAL_GUIDES.map((guide) => (
            <article
              key={guide.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
            >
              <div className="relative h-56 w-full bg-slate-100">
                <Image
                  src={guide.image}
                  alt={guide.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-xs">
                  {guide.category}
                </span>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Division Brief</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                    {guide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {guide.excerpt}
                  </p>
                </div>
                <Link
                  href={guide.href}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0066a1] hover:text-[#D9411A] pt-2 transition-colors"
                >
                  <span>{guide.linkLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0066a1]">
              <Newspaper className="h-3.5 w-3.5" />
              Group Dispatches &amp; Announcements
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Latest KonkanArabia News &amp; Milestones
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {VERIFIED_NEWS_UPDATES.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
              >
                <div className="relative h-56 w-full bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-amber-500 text-slate-950 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                      {item.date}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0066a1] hover:text-[#D9411A] pt-2 transition-colors"
                  >
                    <span>Explore Division</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
