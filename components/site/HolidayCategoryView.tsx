import Image from 'next/image';
import Link from 'next/link';
import { Calendar, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Price } from '@/components/ui/price';
import { Button } from '@/components/ui/button';
import { getDestinations } from '@/app/actions/destinations';
import { imageOrFallback } from '@/lib/images';

interface HolidayCategoryViewProps {
  slug: string;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  travelTypeParam: string;
  filterMode: 'domestic' | 'international' | 'all';
  keywords?: string[];
  highlights: string[];
  heroImage?: string;
}

const HOLIDAY_SUBNAV = [
  { label: 'All Holidays', href: '/holidays' },
  { label: 'Domestic Tours', href: '/holidays/domestic' },
  { label: 'International Tours', href: '/holidays/international' },
  { label: 'Group Tours', href: '/holidays/group' },
  { label: 'Honeymoon', href: '/holidays/honeymoon' },
  { label: 'Family', href: '/holidays/family' },
  { label: 'Corporate Tours', href: '/holidays/corporate' },
  { label: 'Destination Weddings', href: '/holidays/destination-weddings' },
  { label: 'Custom Tour Builder', href: '/holidays/custom-tours' },
  { label: 'Visa Assistance', href: '/holidays/visa-assistance' },
  { label: 'Travel Insurance', href: '/holidays/travel-insurance' },
  { label: 'Docs Checklist', href: '/holidays/documents-checklist' },
  { label: 'Special Offers', href: '/holidays/offers' },
];

export default async function HolidayCategoryView({
  slug,
  badge,
  title,
  highlight,
  description,
  travelTypeParam,
  filterMode,
  keywords = [],
  highlights,
  heroImage = '/hero/hero-dubai.webp',
}: HolidayCategoryViewProps) {
  const allDestinations: any[] = await getDestinations();

  let matched = allDestinations;
  if (filterMode === 'domestic') {
    matched = allDestinations.filter((d) => d.type === 'Domestic');
  } else if (filterMode === 'international') {
    matched = allDestinations.filter((d) => d.type === 'International' || !d.type);
  } else if (keywords.length > 0) {
    const byKeyword = allDestinations.filter((d) => {
      const hay = `${d.name || ''} ${d.description || ''}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw.toLowerCase()));
    });
    if (byKeyword.length > 0) matched = byKeyword;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge={badge}
        title={title}
        highlight={highlight}
        description={description}
        breadcrumbs={[
          { label: 'Holidays', href: '/holidays' },
          { label: `${title} ${highlight}`.trim(), href: `/holidays/${slug}` },
        ]}
        imageSrc={heroImage}
        actions={[
          { label: `Request ${highlight} Quote`, href: `/enquiry?service=${encodeURIComponent(travelTypeParam)}` },
          { label: 'Open Custom Tour Builder', href: '/holidays/custom-tours', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-12 space-y-12">
        {/* Horizontal Division Sub-Nav */}
        <nav aria-label="Holiday sections" className="flex flex-wrap gap-2">
          {HOLIDAY_SUBNAV.map((item) => {
            const active = item.href === `/holidays/${slug}`;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#004e7c] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0066a1] hover:text-[#004e7c]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Key Inclusions */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700">
            <Sparkles className="h-4 w-4" />
            <span>Curated Inclusions &amp; Standards</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {highlights.map((h) => (
              <div
                key={h}
                className="flex items-start gap-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 p-4 text-sm font-medium text-slate-700"
              >
                <CheckCircle2 className="h-4 w-4 text-[#0066a1] shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Live Matching Packages */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Available Curated Packages ({matched.length})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Loaded directly from KonkanArabia’s live destination catalog. Select any itinerary for full details or request custom customization.
              </p>
            </div>
            <Link href="/destinations">
              <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c] font-semibold">
                View Complete Catalog
              </Button>
            </Link>
          </div>

          {matched.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {matched.slice(0, 9).map((dest) => {
                const optImg = dest.image?.includes('/upload/')
                  ? dest.image.replace('/upload/', '/upload/q_auto,f_auto,w_800/')
                  : dest.image;

                return (
                  <article
                    key={dest.id || dest._id}
                    className="bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift overflow-hidden flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="relative h-56 w-full bg-slate-100">
                        <Image
                          src={imageOrFallback(optImg)}
                          alt={dest.name || 'Holiday destination'}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover"
                        />
                        {dest.type && (
                          <span className="absolute top-3 left-3 rounded-full bg-white/95 text-[#004e7c] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                            {dest.type}
                          </span>
                        )}
                      </div>
                      <div className="p-6 space-y-2.5">
                        {dest.duration && (
                          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{dest.duration}</span>
                          </p>
                        )}
                        <h3 className="text-xl font-serif font-bold text-slate-900">
                          {dest.name}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {dest.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Starting From
                        </span>
                        {dest.priceMin ? (
                          <Price
                            amount={dest.priceMin}
                            sourceCurrency="INR"
                            showConversion={true}
                            className="text-base font-black text-slate-900"
                          />
                        ) : (
                          <span className="text-sm font-bold text-slate-800">On Request</span>
                        )}
                      </div>
                      <Link href={`/destinations/${dest.id}`}>
                        <Button size="sm" className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                          Details
                          <ArrowRight className="h-3.5 w-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-4">
              <h3 className="text-xl font-serif font-bold text-slate-900">
                Bespoke {highlight} Itineraries Crafted on Request
              </h3>
              <p className="text-sm text-slate-600 max-w-xl mx-auto">
                Live catalog packages load when connected to the database, or submit your departure dates and destination preferences in our Custom Tour Builder for a tailored quotation.
              </p>
              <Link href="/holidays/custom-tours" className="inline-block">
                <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                  Build Custom Itinerary
                </Button>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
