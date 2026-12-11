import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Joint Ventures & Strategic Growth',
  description:
    'Discover KonkanArabia’s European Joint Venture with Travel Studio by Eva Pérez alongside hospitality project collaborations such as Resort SuvarnKonkan Palace.',
  alternates: { canonical: '/corporate/joint-ventures' },
};

export default function CorporateJointVenturesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Cross-Border Ventures"
        title="Strategic"
        highlight="Joint Ventures"
        description="Uniting hospitality expertise, coastal development, and international destination management across India, the UAE, and Europe."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Joint Ventures', href: '/corporate/joint-ventures' },
        ]}
        imageSrc="/partners/europe-jv-hero.webp"
        actions={[
          { label: 'Full Europe JV Showcase', href: '/europe-joint-venture' },
          { label: 'Propose Joint Venture', href: '/corporate/partnerships', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative h-72 lg:h-auto min-h-[280px] bg-slate-100">
            <Image
              src="/partners/eva-perez-portrait.webp"
              alt="Eva Pérez — Europe Joint Venture"
              fill
              className="object-cover object-top"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
            <span className="inline-block rounded-full bg-amber-500/15 text-amber-800 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Featured Alliance
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              KonkanArabia Holidays × Travel Studio by Eva Pérez
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Our cross-continental joint venture connects Spain, Poland, France, Italy, and Switzerland outbound &amp; inbound travel programs directly with India and UAE hospitality infrastructure.
            </p>
            <div className="pt-2">
              <Link href="/europe-joint-venture">
                <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
                  Explore Europe Joint Venture →
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative h-72 lg:h-auto min-h-[280px] bg-slate-100">
            <Image
              src="/resort_suvarnkonkan_palace.jpg"
              alt="Resort SuvarnKonkan Palace 2027"
              fill
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
            <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Hospitality Development Pipeline (2027)
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Resort SuvarnKonkan Palace &amp; Coastal Partnerships
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Anchored by the upcoming 2027 Resort SuvarnKonkan Palace project on the Maharashtra coast alongside collaborative resort &amp; coastal culinary initiatives.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/hospitality">
                <Button variant="outline" className="rounded-xl">View Hospitality Pipeline</Button>
              </Link>
              <Link href="/corporate/investor-relations">
                <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                  Investor &amp; JV Desk
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
