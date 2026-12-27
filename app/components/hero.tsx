'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules'
import type { SwiperRef } from 'swiper/react'
import { ChevronLeft, ChevronRight, Star, ShieldCheck, Sparkles, Car } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { BrandName } from "@/components/BrandName"
import { useI18n } from "@/lib/i18n-provider"
import { useTranslate } from "@/hooks/use-translated-string"
import TranslatedText from "@/components/TranslatedText"
import { ease, spring } from "@/lib/motion"
import { DEFAULT_HERO_SLIDES, type HeroSlideData } from "@/lib/site-content-defaults"

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'

/** Floating chip orbiting the hero, adapted from freshcart-landing motion system. */
function HeroFloatChip({
  children,
  className,
  delay = 0,
  drift = 8,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  drift?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ ...spring, delay }}
      className={className}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -drift, 0] }}
        transition={{
          duration: 4.5 + delay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="flex items-center gap-2 rounded-2xl border border-white/20 bg-slate-900/80 px-3.5 py-2 shadow-2xl backdrop-blur-md text-white text-xs sm:text-sm font-semibold"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ slides }: { slides?: HeroSlideData[] } = {}) {
  const { lang } = useI18n();
  const tr = useTranslate();
  const heroSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const swiperRef = useRef<SwiperRef>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduce = useReducedMotion();

  const handlePrevSlide = () => {
    const swiper = swiperRef.current?.swiper;
    if (swiper) {
      swiper.slidePrev();
    }
  };
  
  const handleNextSlide = () => {
    const swiper = swiperRef.current?.swiper;
    if (swiper) {
      swiper.slideNext();
    }
  };

  const activeSlide = heroSlides[activeIndex] ?? heroSlides[0];

  return (
    <section className="relative h-[480px] sm:h-[530px] md:h-[620px] lg:h-[520px] xl:h-[560px] overflow-hidden bg-[#002238]">
      <Swiper
        ref={swiperRef}
        modules={[Navigation, Pagination, Autoplay, EffectFade]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        navigation={false}
        pagination={{ clickable: true }}
        autoplay={{
          delay: 5500,
          disableOnInteraction: false,
        }}
        effect="fade"
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="h-full"
      >
        {heroSlides.map((slide, sIdx) => {
          const isActive = sIdx === activeIndex;
          const HeadlineTag = sIdx === 0 ? 'h1' : 'h2';

          if (slide.isBanner) {
            return (
              <SwiperSlide key={slide.id}>
                <div className="relative h-full w-full select-none bg-gradient-to-br from-[#00243d] via-[#004570] to-[#001d33] overflow-hidden">
                  {/* Subtle ambient glow accents matching Konkan Orange-Red & Arabia Gold */}
                  <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#D9411A]/20 blur-3xl" />
                  <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-400/15 blur-3xl" />

                  <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-8 md:px-14 lg:px-16 pt-4 pb-10 lg:py-0 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-3 sm:gap-5 lg:gap-10">
                    {/* Crisp 16:9 Showcase Card (shown first on mobile/tablet, right column on desktop) */}
                    <motion.div
                      key={`banner-img-${slide.id}-${isActive}`}
                      initial={sIdx === 0 && activeIndex === 0 ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease }}
                      className="w-full max-w-[330px] sm:max-w-[440px] md:max-w-[500px] lg:max-w-none lg:col-span-7 lg:order-2"
                    >
                      <div className="relative w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-amber-300/40 shadow-[0_20px_50px_rgba(0,0,0,0.45)] bg-[#001b30]">
                        <Image
                          src={slide.image}
                          alt={slide.title}
                          fill
                          sizes="(max-width: 640px) 330px, (max-width: 768px) 440px, (max-width: 1024px) 500px, 58vw"
                          className="object-cover object-center"
                          priority={sIdx === 0}
                          fetchPriority={sIdx === 0 ? 'high' : 'auto'}
                          loading={sIdx === 0 ? 'eager' : 'lazy'}
                        />
                      </div>
                    </motion.div>

                    {/* Brand Editorial Intro (below on mobile/tablet, left column on desktop) */}
                    <div className="w-full lg:col-span-5 lg:order-1 flex flex-col items-center lg:items-start text-center lg:text-left">
                      <motion.div
                        key={`badge-${slide.id}-${isActive}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease }}
                        className="hidden sm:inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/35 text-amber-300 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <TranslatedText text={slide.badge} />
                      </motion.div>

                      <HeadlineTag className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-black text-white tracking-tight leading-[1.12] mb-2 sm:mb-3">
                        <span className={`block text-sm sm:text-base md:text-lg font-sans font-semibold uppercase text-amber-300 mb-1 ${lang === 'en' ? 'tracking-[0.2em]' : 'tracking-normal'}`}>
                          <TranslatedText text="Welcome To" />
                        </span>
                        <span dir="ltr" className="inline-block">
                          <BrandName variant="dark" className="text-3xl sm:text-4xl md:text-[42px] lg:text-5xl" />
                        </span>
                        <span className="block text-base sm:text-xl md:text-2xl font-serif font-bold text-slate-100 mt-1">
                          <TranslatedText text="Hospitality Group" />
                        </span>
                      </HeadlineTag>

                      <p className="text-xs sm:text-sm md:text-base text-slate-200/90 font-medium max-w-md mb-3 sm:mb-5 text-pretty line-clamp-2 sm:line-clamp-none">
                        <TranslatedText text={slide.subtitle} />
                      </p>

                      <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                        <Link href={slide.link}>
                          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} transition={spring}>
                            <Button
                              size="lg"
                              className="bg-gradient-to-r from-[#F25C2A] via-[#D9411A] to-[#C88D12] hover:from-[#D9411A] hover:to-[#A67108] text-white font-bold shadow-xl border border-amber-300/35 px-5 sm:px-7 py-2.5 sm:py-5 rounded-xl sm:rounded-2xl text-xs sm:text-sm md:text-base cursor-pointer h-auto"
                            >
                              <TranslatedText text={slide.cta} />
                            </Button>
                          </motion.div>
                        </Link>
                        <Link href="/pednecar" className="hidden sm:inline-block">
                          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} transition={spring}>
                            <Button
                              variant="outline"
                              size="lg"
                              className="border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-md shadow-lg px-5 py-5 rounded-2xl text-sm cursor-pointer h-auto"
                            >
                              <Car className="w-4 h-4 mr-2 text-amber-400" />
                              <TranslatedText text="PedneCar Taxi Goa" />
                            </Button>
                          </motion.div>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          }

          return (
            <SwiperSlide key={slide.id}>
              <div className="relative h-full select-none">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  sizes="100vw"
                  className={`object-cover ${slide.objectPosition || "object-center"} transition-transform duration-1000 ease-out`}
                  priority={sIdx === 0}
                  fetchPriority={sIdx === 0 ? 'high' : 'auto'}
                  loading={sIdx === 0 ? 'eager' : 'lazy'}
                />
                {/* Cinematic multi-tier gradients */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/45" />

                <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-white p-4 sm:p-6 z-10 max-w-4xl mx-auto">
                  {/* Category Pill with entrance */}
                  <motion.div
                    key={`badge-${slide.id}-${isActive}`}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease }}
                    className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs sm:text-sm font-semibold tracking-wider uppercase backdrop-blur-sm shadow-lg"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <TranslatedText text={slide.badge} />
                  </motion.div>

                  {/* Full Headline translated as one phrase to preserve grammar & RTL order */}
                  <HeadlineTag className="w-full max-w-full text-center text-3xl sm:text-5xl lg:text-6xl font-serif font-black mb-4 text-white tracking-normal sm:tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] overflow-hidden pb-[0.08em]">
                    <motion.span
                      key={`title-${slide.id}-${isActive}`}
                      initial={reduce ? { opacity: 0 } : { y: "45%", opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
                      transition={{ duration: 0.55, ease }}
                      className="inline-block"
                    >
                      <TranslatedText text={slide.title} />
                    </motion.span>
                  </HeadlineTag>

                  {/* Subtitle with soft fadeUp */}
                  <motion.p
                    key={`sub-${slide.id}-${isActive}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease, delay: 0.25 }}
                    className="text-base sm:text-xl md:text-2xl mb-8 font-medium text-slate-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] max-w-2xl text-balance"
                  >
                    <TranslatedText text={slide.subtitle} />
                  </motion.p>

                  {/* CTA Buttons with spring physics */}
                  <motion.div
                    key={`cta-${slide.id}-${isActive}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease, delay: 0.35 }}
                    className="flex flex-wrap items-center justify-center gap-3.5"
                  >
                    <Link href={slide.link}>
                      <motion.div
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        transition={spring}
                      >
                        <Button
                          size="lg"
                          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-xl shadow-amber-500/20 px-7 sm:px-9 py-5 sm:py-6 rounded-2xl text-sm sm:text-base cursor-pointer"
                        >
                          <TranslatedText text={slide.cta} />
                        </Button>
                      </motion.div>
                    </Link>

                    <Link href="/pednecar">
                      <motion.div
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        transition={spring}
                      >
                        <Button
                          variant="outline"
                          size="lg"
                          className="border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-md shadow-lg px-6 py-5 sm:py-6 rounded-2xl text-sm sm:text-base cursor-pointer"
                        >
                          <Car className="w-4 h-4 mr-2 text-amber-400" />
                          <TranslatedText text="PedneCar Taxi Goa" />
                        </Button>
                      </motion.div>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Floating orbital chips inspired by freshcart-landing */}
      {!activeSlide?.isBanner && (
        <>
          <HeroFloatChip
            delay={0.4}
            drift={6}
            className="hidden md:block absolute bottom-8 left-8 z-20 pointer-events-none"
          >
            <span className="flex items-center gap-1.5 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-bold text-white">4.9/5</span>
            </span>
            <span className="text-slate-300 font-medium"><TranslatedText text="10,000+ Journeys Hosted" /></span>
          </HeroFloatChip>

          <HeroFloatChip
            delay={0.6}
            drift={7}
            className="hidden lg:block absolute bottom-8 right-8 z-20 pointer-events-none"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-200"><TranslatedText text="Verified Chauffeurs & 24/7 Airport Support" /></span>
          </HeroFloatChip>
        </>
      )}

      {/* Navigation arrows with spring hover */}
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={spring}
        className="hidden md:block absolute top-[28%] lg:top-1/2 left-4 z-20 -translate-y-1/2"
      >
        <Button
          variant="outline"
          size="icon"
          className="rounded-full bg-white/80 hover:bg-white border-none shadow-lg text-slate-800"
          onClick={handlePrevSlide}
          aria-label={tr("Previous slide")}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
      </motion.div>

      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={spring}
        className="hidden md:block absolute top-[28%] lg:top-1/2 right-4 z-20 -translate-y-1/2"
      >
        <Button
          variant="outline"
          size="icon"
          className="rounded-full bg-white/80 hover:bg-white border-none shadow-lg text-slate-800"
          onClick={handleNextSlide}
          aria-label={tr("Next slide")}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </motion.div>
    </section>
  )
}
