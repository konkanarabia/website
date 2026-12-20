import Link from 'next/link';
import Image from 'next/image';
import Breadcrumbs, { type BreadcrumbItem } from './Breadcrumbs';
import { Button } from '@/components/ui/button';
import TranslatedText from '@/components/TranslatedText';

interface BannerAction {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary';
}

interface PageBannerProps {
  badge?: string;
  title: string;
  highlight?: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  imageSrc?: string;
  actions?: BannerAction[];
}

export default function PageBanner({
  badge,
  title,
  highlight,
  description,
  breadcrumbs,
  imageSrc = '/hero/about-hero.webp',
  actions,
}: PageBannerProps) {
  const fullHeading = highlight ? `${title} ${highlight}` : title;

  return (
    <section className="relative overflow-hidden bg-[#003454] text-white pt-14 pb-16 md:pt-20 md:pb-24">
      <div className="absolute inset-0 opacity-30">
        <Image
          src={imageSrc}
          alt={fullHeading}
          fill
          priority
          className="object-cover object-center"
        />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#002842]/95 via-[#004e7c]/85 to-[#003152]/95"
        aria-hidden="true"
      />
      <div className="container relative z-10 mx-auto px-4 sm:px-6 max-w-6xl">
        <Breadcrumbs items={breadcrumbs} variant="dark" />
        {badge && (
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-300/40 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-200 mb-5">
            <TranslatedText text={badge} />
          </div>
        )}
        <h1
          aria-label={fullHeading}
          className="text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white max-w-4xl leading-tight mb-5"
        >
          {highlight ? (
            <>
              <TranslatedText text={title} />{' '}
              <span className="text-amber-300">
                <TranslatedText text={highlight} />
              </span>
            </>
          ) : (
            <TranslatedText text={title} />
          )}
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-200 max-w-3xl leading-relaxed font-normal">
          <TranslatedText text={description} />
        </p>
        {actions && actions.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {actions.map((action) => (
              <Link key={action.href + action.label} href={action.href}>
                <Button
                  size="lg"
                  className={
                    action.variant === 'secondary'
                      ? 'bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold rounded-xl'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg'
                  }
                >
                  <TranslatedText text={action.label} />
                </Button>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
