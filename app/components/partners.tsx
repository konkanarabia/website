"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import TranslatedText from "@/components/TranslatedText";
import { PartnerLogoImage } from "@/components/shared/PartnerLogoImage";
import { Button } from "@/components/ui/button";
import { fadeUp, inView, spring, stagger } from "@/lib/motion";
import { getDefaultPartners, type PartnerGroupsData } from "@/lib/site-content-defaults";

const PartnerSection = ({ title, items }: { title: string; items: { name: string; logo: string }[] }) => (
  <motion.div variants={fadeUp} {...inView} className="mb-14">
    <h3 className="text-xl sm:text-2xl font-bold mb-6 text-center text-slate-800 font-serif">
      <TranslatedText text={title} />
    </h3>
    <motion.div
      variants={stagger(0.04, 0.05)}
      className="flex flex-wrap justify-center gap-4 sm:gap-6 items-center"
    >
      {items.map((partner) => (
        <motion.div
          key={partner.name}
          variants={fadeUp}
          whileHover={{ y: -4, scale: 1.04 }}
          transition={spring}
          className="group relative flex flex-col items-center justify-center p-3.5 sm:p-4 bg-white rounded-2xl shadow-soft hover:shadow-lift transition-shadow duration-300 w-28 min-h-[7.25rem] sm:w-32 sm:min-h-[8rem] border border-slate-200/80"
        >
          <div className="relative w-20 h-14 sm:w-24 sm:h-16 mb-2 flex items-center justify-center transition-all duration-300 group-hover:scale-108">
            <PartnerLogoImage
              src={partner.logo}
              alt={partner.name}
              width={96}
              height={64}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-[10px] font-bold text-slate-500 text-center uppercase tracking-wider line-clamp-2 leading-tight max-w-full px-1">
            {partner.name}
          </span>
        </motion.div>
      ))}
    </motion.div>
  </motion.div>
);

export default function Partners({
  headingTag = "h2",
  data,
}: {
  headingTag?: "h1" | "h2";
  data?: PartnerGroupsData;
} = {}) {
  const Heading = headingTag;
  const partners = data ?? getDefaultPartners();
  return (
    <section className="py-20 bg-slate-50/60 overflow-hidden">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          variants={fadeUp}
          {...inView}
          className="text-center mb-16"
        >
          <Heading className="text-4xl md:text-5xl font-serif font-black text-slate-900 mb-4 tracking-tight">
            <TranslatedText text="Our Strategic Partners" />
          </Heading>
          <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full mb-4" />
          <p className="text-slate-600 max-w-2xl mx-auto text-base sm:text-lg">
            <TranslatedText text="We collaborate with the world's leading airline, hotel, and travel brands to ensure exceptional standards for every journey." />
          </p>
        </motion.div>

        <PartnerSection title="Hotel Partners" items={partners.hotels} />
        <PartnerSection title="Airline Partners" items={partners.airlines} />
        <PartnerSection title="Booking Partners" items={partners.booking} />
        <PartnerSection title="Tour Partners" items={partners.tour} />

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link href="/partners">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6">
              <TranslatedText text="View Partner Directory" />
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
          <Link href="/partner/register">
            <Button
              variant="outline"
              className="border-[#004e7c]/30 text-[#004e7c] font-bold rounded-xl px-6"
            >
              <TranslatedText text="Become a Partner" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
