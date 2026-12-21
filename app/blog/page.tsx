import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Newspaper } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { DEFAULT_BLOG_POSTS, DEFAULT_NEWS_POSTS } from '@/lib/blog-defaults';
import { getPublishedPostsByType } from '@/lib/public-cms';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { TranslatedText } from '@/components/TranslatedText';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Travel Journal, News & Updates',
  description:
    'Travel guides, Konkan & Goa trip planning resources, official group news updates, and coastal culinary heritage highlights from KonkanArabia Hospitality Group.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const [cmsBlogPosts, cmsNewsPosts] = await Promise.all([
    getPublishedPostsByType('blog'),
    getPublishedPostsByType('news'),
  ]);

  const dbBlogSlugs = new Set(cmsBlogPosts.map((p) => p.slug));
  const defaultGuides = DEFAULT_BLOG_POSTS.filter((g) => !dbBlogSlugs.has(g.slug));
  const dbNewsSlugs = new Set(cmsNewsPosts.map((p) => p.slug));
  const defaultNews = DEFAULT_NEWS_POSTS.filter((n) => !dbNewsSlugs.has(n.slug));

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
        {cmsBlogPosts.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              <TranslatedText text="Latest Editorial Dispatches" />
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {cmsBlogPosts.map((post) => (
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
                        <TranslatedText text={post.category} />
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
                        <TranslatedText text={post.title} />
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        <TranslatedText text={post.excerpt} />
                      </p>
                      {post.contentHtml ? (
                        <details className="pt-2">
                          <summary className="text-xs font-bold text-[#0066a1] cursor-pointer hover:text-[#D9411A]">
                            <TranslatedText text="Read Full Article" />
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

        {defaultGuides.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {defaultGuides.map((guide) => (
              <article
                key={guide.slug}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
              >
                <div className="relative h-56 w-full bg-slate-100">
                  <Image
                    src={guide.imageUrl}
                    alt={guide.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-xs">
                    <TranslatedText text={guide.category} />
                  </span>
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span><TranslatedText text="Division Brief" /></span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                      <TranslatedText text={guide.title} />
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      <TranslatedText text={guide.excerpt} />
                    </p>
                  </div>
                  {guide.href && (
                    <Link
                      href={guide.href}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#0066a1] hover:text-[#D9411A] pt-2 transition-colors"
                    >
                      <span><TranslatedText text={guide.linkLabel || 'Explore Division'} /></span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <section className="space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0066a1]">
              <Newspaper className="h-3.5 w-3.5" />
              <TranslatedText text="Group Dispatches & Announcements" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              <TranslatedText text="Latest KonkanArabia News & Milestones" />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {cmsNewsPosts.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
              >
                {item.imageUrl ? (
                  <div className="relative h-56 w-full bg-slate-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-amber-500 text-slate-950 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                      <TranslatedText text={item.category} />
                    </span>
                  </div>
                ) : null}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    {item.publishedAt && (
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                        {item.publishedAt}
                      </p>
                    )}
                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                      <TranslatedText text={item.title} />
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      <TranslatedText text={item.excerpt} />
                    </p>
                  </div>
                </div>
              </article>
            ))}
            {defaultNews.map((item) => (
              <article
                key={item.slug}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
              >
                <div className="relative h-56 w-full bg-slate-100">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-amber-500 text-slate-950 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    <TranslatedText text={item.category} />
                  </span>
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    {item.badgeDate && (
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                        <TranslatedText text={item.badgeDate} />
                      </p>
                    )}
                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                      <TranslatedText text={item.title} />
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      <TranslatedText text={item.excerpt} />
                    </p>
                  </div>
                  {item.href && (
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#0066a1] hover:text-[#D9411A] pt-2 transition-colors"
                    >
                      <span><TranslatedText text={item.linkLabel || 'Explore Division'} /></span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
