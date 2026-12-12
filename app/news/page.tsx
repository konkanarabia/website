import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Newspaper } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { VERIFIED_NEWS_UPDATES } from '@/lib/corporate-data';
import { getPublishedPostsByType } from '@/lib/public-cms';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { Button } from '@/components/ui/button';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'News & Updates',
  description:
    'Official announcements, project updates, international partnership milestones, and fleet expansion notices from KonkanArabia Hospitality Group.',
  alternates: { canonical: '/news' },
};

export default async function NewsPage() {
  const cmsNews = await getPublishedPostsByType('news');

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Corporate Dispatch"
        title="News &"
        highlight="Group Updates"
        description="Verified announcements covering KonkanArabia Hospitality Group’s regional resort pipeline, European joint venture, PedneCar fleet, and culinary franchise network."
        breadcrumbs={[
          { label: 'Resources', href: '/news' },
          { label: 'News & Updates', href: '/news' },
        ]}
        actions={[
          { label: 'Press & Media Kit', href: '/press' },
          { label: 'Explore Editorial Blog', href: '/blog', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        {cmsNews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {cmsNews.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col"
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
                      {item.category}
                    </span>
                  </div>
                ) : null}
                <div className="p-6 sm:p-8 flex-1 space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                    <Newspaper className="h-3.5 w-3.5" />
                    <span>{item.publishedAt || 'Update'}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.excerpt}
                  </p>
                  {item.contentHtml ? (
                    <details className="pt-2">
                      <summary className="text-xs font-bold text-[#0066a1] cursor-pointer hover:text-[#D9411A]">
                        Read Full Dispatch
                      </summary>
                      <div
                        className="prose prose-sm max-w-none text-slate-700 mt-3 pt-3 border-t border-slate-100"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(item.contentHtml) }}
                      />
                    </details>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {VERIFIED_NEWS_UPDATES.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
            >
              <div className="relative h-60 w-full bg-slate-100">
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
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                    <Newspaper className="h-3.5 w-3.5" />
                    <span>{item.date}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <div className="pt-2">
                  <Link href={item.href}>
                    <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c] font-semibold">
                      View Division Details
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <PlaceholderNotice
          title="Dynamic CMS Newsroom Expansion"
          message="These curated notices reflect verified active initiatives across the platform. Dated press bulletins and quarterly company news articles managed via the Admin Content CMS will publish automatically to this stream once enabled."
        />
      </div>
    </div>
  );
}
