'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Utensils, ZoomIn } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';
import {
  KONKAN_SWAD_AVAILABILITY_NOTES,
  KONKAN_SWAD_BANNER_IMAGE,
  KONKAN_SWAD_MENU_CARDS,
  KONKAN_SWAD_MENU_GROUPS,
} from '@/lib/konkan-swad-data';

export function KonkanSwadBanner({
  ctaHref,
  ctaLabel = 'Explore Full Menu & Gallery',
}: {
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <section className="rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-lg">
      <div className="relative aspect-[16/9] w-full bg-slate-950">
        <Image
          src={KONKAN_SWAD_BANNER_IMAGE}
          alt="Konkan Swad — Malvani & Goan Sea Food Speciality Restaurant in a 3 Star Resort, managed by KonkanArabia Hospitality Group"
          fill
          sizes="(max-width: 1280px) 100vw, 1200px"
          className="object-cover"
          priority={Boolean(ctaHref)}
        />
      </div>
      <div className="px-6 py-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-950 via-[#003b5e] to-slate-950 text-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-[0.2em]">
            <Utensils className="w-3.5 h-3.5" />
            <TranslatedText text="Managed by KonkanArabia Hospitality Group" />
          </div>
          <p className="text-sm sm:text-base font-medium text-slate-100 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
            <TranslatedText text="At La Casa Royale • Devbag Sangam Beach, Malvan" />
          </p>
        </div>
        {ctaHref && (
          <Link href={ctaHref} className="shrink-0">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-5 py-2.5 flex items-center gap-2">
              <TranslatedText text={ctaLabel} />
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        )}
      </div>
    </section>
  );
}

function MenuCardTile({
  title,
  subtitle,
  src,
  alt,
}: {
  title: string;
  subtitle: string;
  src: string;
  alt: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group text-left bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl overflow-hidden transition-all duration-300 flex flex-col w-full"
        >
          <div className="relative aspect-[804/1137] w-full bg-[#3b0c0c] overflow-hidden">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/95 text-slate-900 flex items-center justify-center shadow-lg opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all">
              <ZoomIn className="h-4 w-4" />
            </div>
          </div>
          <div className="p-5 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                <TranslatedText text={title} />
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                <TranslatedText text={subtitle} />
              </p>
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-3 py-1.5 rounded-xl shrink-0">
              <TranslatedText text="Tap to Zoom" />
            </span>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-3 sm:p-5 bg-white rounded-3xl">
        <div className="relative aspect-[804/1137] w-full max-w-[640px] mx-auto rounded-2xl overflow-hidden bg-[#3b0c0c]">
          <Image src={src} alt={alt} fill sizes="(max-width: 768px) 95vw, 640px" className="object-contain" />
        </div>
        <div className="pt-3 px-1">
          <DialogTitle className="text-xl font-bold text-slate-900">
            <TranslatedText text={title} />
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-600 mt-1">
            <TranslatedText text={subtitle} />
          </DialogDescription>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function KonkanSwadMenuCardsStrip({ menuHref }: { menuHref?: string }) {
  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/70 text-xs font-bold uppercase tracking-wider mb-3">
            <Utensils className="w-3.5 h-3.5 text-amber-600" />
            <TranslatedText text="Official Menu Cards" />
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            <TranslatedText text="Konkan Swad Menu" />
          </h2>
          <p className="text-slate-600 mt-2 max-w-2xl">
            <TranslatedText text="Browse our coastal seafood curries, special thalis, breakfasts, starters, beverages, and homemade Konkan takeaways. Click any card to inspect full size." />
          </p>
        </div>
        {menuHref && (
          <Link href={menuHref} className="shrink-0">
            <Button variant="outline" className="rounded-xl font-bold border-slate-300 hover:border-amber-500 hover:bg-amber-50">
              <TranslatedText text="View Full Digital Menu" />
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {KONKAN_SWAD_MENU_CARDS.map((card) => (
          <MenuCardTile
            key={card.id}
            title={card.title}
            subtitle={card.subtitle}
            src={card.src}
            alt={card.alt}
          />
        ))}
      </div>
    </section>
  );
}

export function KonkanSwadMenuSection() {
  return (
    <div id="menu" className="container mx-auto px-4 pb-16 space-y-14 scroll-mt-24">
      <KonkanSwadBanner />

      <section className="space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200/80 text-xs font-bold uppercase tracking-wider mb-3">
            <Utensils className="w-3.5 h-3.5" />
            <TranslatedText text="Full Menu" />
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            <TranslatedText text="Explore Our Menu & Prices" />
          </h2>
          <p className="text-slate-600 mt-2">
            <TranslatedText text="Authentic Malvani & Goan seafood, North Indian classics, Konkani breakfast, evening bites, beverages, and homemade coastal takeaways." />
          </p>
        </div>

        <Tabs defaultValue="main-course" className="w-full">
          <TabsList className="grid grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto h-auto p-1.5 mb-8 rounded-2xl bg-slate-100">
            {KONKAN_SWAD_MENU_GROUPS.map((group) => (
              <TabsTrigger
                key={group.id}
                value={group.id}
                className="py-3 px-4 rounded-xl text-sm font-bold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
              >
                <TranslatedText text={group.label} />
              </TabsTrigger>
            ))}
          </TabsList>

          {KONKAN_SWAD_MENU_GROUPS.map((group) => (
            <TabsContent key={group.id} value={group.id} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {group.categories.map((cat) => (
                  <div
                    key={cat.title}
                    className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 flex flex-col"
                  >
                    <h3 className="text-lg font-bold text-slate-900 pb-3 mb-3 border-b border-amber-500/30">
                      <TranslatedText text={cat.title} />
                    </h3>
                    <ul className="divide-y divide-slate-200/70 flex-1">
                      {cat.items.map((dish) => {
                        const isVariable =
                          dish.price === 'Market Price' || dish.price === 'By Order';
                        return (
                          <li
                            key={dish.name}
                            className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                          >
                            <span className="text-slate-700 font-medium">{dish.name}</span>
                            <span
                              className={
                                isVariable
                                  ? 'text-xs font-bold uppercase tracking-wide text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full shrink-0'
                                  : 'font-bold text-slate-900 shrink-0 tabular-nums'
                              }
                            >
                              {dish.price}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    {cat.note && (
                      <p className="mt-4 pt-3 border-t border-slate-200/70 text-xs text-slate-500 italic">
                        <TranslatedText text={cat.note} />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <div className="max-w-4xl mx-auto p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-sm text-amber-950 text-center">
          <TranslatedText text={KONKAN_SWAD_AVAILABILITY_NOTES} />
        </div>
      </section>

      <KonkanSwadMenuCardsStrip />
    </div>
  );
}
