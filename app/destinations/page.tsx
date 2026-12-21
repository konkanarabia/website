import type { Metadata } from 'next';
import DestinationList from "../components/destination-list";
import TranslatedText from "@/components/TranslatedText";
import { Sparkles } from 'lucide-react';

// Rendered at build time and re-rendered at most every 5 minutes. Without
// MONGO_URI (CI, local builds) getDestinations returns [] and the page builds empty.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Luxury Holiday Packages | Domestic & International Tours',
  description: 'Explore our handpicked collection of luxury holiday packages. From the serene beaches of Konkan to international dream destinations, plan your perfect getaway with KonkanArabia.',
  keywords: 'holiday packages, honeymoon tours, family vacation, international travel, domestic tours, Konkan tourism',
};

export default function DestinationsPage() {
  return (
    <div className="bg-white min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 mb-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500/10 text-amber-700 border border-amber-300/60 rounded-full text-sm font-bold tracking-wide uppercase mb-6">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <TranslatedText text="Curated Experiences" />
          </div>
          <h1 className="text-5xl md:text-7xl font-serif font-black text-slate-900 mb-8 tracking-tighter">
            <TranslatedText text="Handpicked" /> <span className="text-amber-600"><TranslatedText text="Journeys" /></span>
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed font-medium max-w-3xl mx-auto">
            <TranslatedText text="From the mystical valleys of Japan to the sun-kissed sands of the Konkan coast. Discover travel stories written just for you." />
          </p>
        </div>
      </div>
      
      <DestinationList />
    </div>
  );
}
