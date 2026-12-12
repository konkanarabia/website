import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Briefcase,
  Compass,
  FileCheck2,
  Gift,
  Globe,
  Heart,
  Map,
  Plane,
  Users,
} from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Holidays & Curated Tourism',
  description:
    'Explore KonkanArabia Domestic Tours, International Getaways, Honeymoon & Family Packages, Group Tours, Corporate Tours, Destination Weddings, Custom Tour Builder, and Visas.',
  alternates: { canonical: '/holidays' },
};

const HOLIDAY_CATEGORIES = [
  {
    title: 'Domestic & International Packages',
    desc: 'Browse curated Konkan, Goa, Kerala, Kashmir, Rajasthan, Dubai, Vietnam, Europe & Maldives tour packages.',
    href: '/destinations',
    icon: Map,
  },
  {
    title: 'Custom Tour Builder',
    desc: 'Design a bespoke day-by-day route matching your preferred dates, hotel tier, and budget.',
    href: '/holidays/custom-tours',
    icon: Compass,
  },
  {
    title: 'Group & Corporate Tours',
    desc: 'Managed group departures, dealer conferences & team offsites across India and UAE.',
    href: '/enquiry?service=group-tour&destination=Group%20Tour%20Package',
    icon: Users,
  },
  {
    title: 'Honeymoon & Family Getaways',
    desc: 'Romantic beach retreats, houseboats & multi-generational vacations with private transport.',
    href: '/enquiry?service=honeymoon-family&destination=Honeymoon%20or%20Family%20Holiday',
    icon: Heart,
  },
  {
    title: 'Destination Weddings & Events',
    desc: 'Coastal Konkan, Goa & heritage resort celebrations with full hospitality logistics.',
    href: '/events',
    icon: Gift,
  },
  {
    title: 'Visa Processing Services',
    desc: 'UAE / Dubai tourist visas and international travel documentation guidance.',
    href: '/visas',
    icon: Plane,
  },
  {
    title: 'Documents & Pre-Departure Checklist',
    desc: 'Interactive readiness checklist for passports, visas, insurance & airport pickups.',
    href: '/holidays/documents-checklist',
    icon: FileCheck2,
  },
  {
    title: 'India–Europe Luxury Tours',
    desc: 'Curated European itineraries through our strategic Travel Studio by Eva Pérez alliance.',
    href: '/europe-joint-venture',
    icon: Globe,
  },
  {
    title: 'Corporate Travel Desk',
    desc: 'GST-compliant business travel, executive flights & Dubai corporate hotel coordination.',
    href: '/corporate',
    icon: Briefcase,
  },
];

export default function HolidaysHubPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Holidays & Tourism Division"
        title="Curated Holidays Across"
        highlight="India, Dubai & Beyond"
        description="Handcrafted travel experiences organized around every travel style—from domestic Konkan & Goa getaways to Dubai, Southeast Asia, and European itineraries."
        breadcrumbs={[{ label: 'Holidays', href: '/holidays' }]}
        imageSrc="/hero/hero-dubai.webp"
        actions={[
          { label: 'Browse Live Packages', href: '/destinations' },
          { label: 'Open Custom Tour Builder', href: '/holidays/custom-tours', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOLIDAY_CATEGORIES.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="group bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift p-6 space-y-3 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] group-hover:bg-[#004e7c] group-hover:text-white flex items-center justify-center transition-colors">
                  <cat.icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-serif font-bold text-slate-900 group-hover:text-[#0066a1]">
                  {cat.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cat.desc}</p>
              </div>
              <span className="text-xs font-bold text-[#0066a1] pt-2 inline-block">
                Explore →
              </span>
            </Link>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Ready for a Tailored Quotation?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Submit your travel dates and passenger count to receive an itemized itinerary from our Navi Mumbai or Dubai specialists.
            </p>
          </div>
          <Link href="/enquiry" className="shrink-0">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6 h-12">
              Booking Enquiry
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
