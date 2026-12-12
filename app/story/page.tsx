import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Anchor, Compass, Globe, Hotel, MapPin, ShieldCheck, Utensils } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';
import { COMPANY_INFO } from '@/lib/corporate-data';

export const metadata: Metadata = {
  title: 'Our Story',
  description:
    'Discover how KonkanArabia Hospitality Group connects the cultural warmth of India’s Konkan coast with Dubai hospitality standards across tourism, stays, fleet, and cuisine.',
  alternates: { canonical: '/story' },
};

const MILESTONES = [
  {
    badge: '2010 — Fleet Heritage',
    title: 'PedneCar Goa Tourist Vehicle Division',
    description:
      'Operating from Peddem, Mapusa in Goa, our tourist transport division built reliable, chauffeur-driven Goa taxi and group coach services for coastal travelers.',
    icon: MapPin,
  },
  {
    badge: '2023 — Corporate Incorporation',
    title: 'MCA Incorporation & Statutory Licensing',
    description: `${COMPANY_INFO.legalName} formalized under MCA CIN U55101PN2023PTC225460, accompanied by Maharashtra Tourism (Reg 21005), Goa Tourism (TRAN011678), MSME Udyam, and NIDHI certifications.`,
    icon: ShieldCheck,
  },
  {
    badge: 'India ↔ UAE — Cross-Border Hospitality',
    title: 'Konkan Coast & Dubai Tourism Operations',
    description:
      'Dual presence linking our Navi Mumbai Corporate HQ and Malvan Registered Office with KonkanArabia Tourism LLC in Al Barsha 1, Dubai.',
    icon: Globe,
  },
  {
    badge: 'Multi-Division Expansion',
    title: 'Hospitality Stays, Dining & Europe Corridor',
    description:
      'Expanded into boutique beachfront stays (Siddhivinayak Devbag, La Casa Royale), Mumbai to Malabar Food Express culinary outlets, our European alliance with Eva Pérez, and Resort SuvarnKonkan Palace (target 2027).',
    icon: Hotel,
  },
];

export default function StoryPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Konkan Coast • Dubai • Europe Corridor"
        title="Our Story:"
        highlight="Connecting Lands Through Hospitality"
        description="A hospitality group rooted in the timeless warmth of Konkan’s coastline and inspired by Dubai’s international benchmark for service, scale, and precision."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Our Story', href: '/story' },
        ]}
        actions={[
          { label: 'Explore Mission & Vision', href: '/mission-vision' },
          { label: 'View Certifications', href: '/certifications', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10">
          <div className="lg:col-span-5 relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-slate-900">
            <Image
              src="/story/journey-poster.webp"
              alt="KonkanArabia coastal heritage journey"
              fill
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
              Coastal Roots, Global Standards
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
              Built Between Two Vibrant Worlds
            </h2>
            <p className="text-slate-600 leading-relaxed text-base">
              KonkanArabia draws its cultural identity from two regions celebrated for welcoming guests: India’s serene Konkan coast—known for Malvani hospitality, maritime heritage, and pristine beaches—and Dubai, a global hub of luxury tourism and operational discipline.
            </p>
            <p className="text-slate-600 leading-relaxed text-base">
              Across holidays, licensed Goa transport under PedneCar, curated coastal properties, visa advisory, and Mumbai to Malabar coastal cuisine, our mission centers on authentic, trustworthy hospitality for every traveler.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div className="text-center sm:text-left">
                <Anchor className="h-5 w-5 text-[#0066a1] mb-1 mx-auto sm:mx-0" />
                <p className="text-xs font-bold text-slate-900 uppercase">Konkan & Goa</p>
                <p className="text-xs text-slate-500">Coastal Stays & Fleet</p>
              </div>
              <div className="text-center sm:text-left">
                <Compass className="h-5 w-5 text-[#0066a1] mb-1 mx-auto sm:mx-0" />
                <p className="text-xs font-bold text-slate-900 uppercase">Dubai UAE</p>
                <p className="text-xs text-slate-500">Inbound & Visas</p>
              </div>
              <div className="text-center sm:text-left">
                <Utensils className="h-5 w-5 text-[#0066a1] mb-1 mx-auto sm:mx-0" />
                <p className="text-xs font-bold text-slate-900 uppercase">Culinary & JV</p>
                <p className="text-xs text-slate-500">Franchise & Europe</p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
              Verified Group Milestones
            </h2>
            <p className="text-slate-600 mt-2">
              Documented corporate, operational, and cross-border milestones across KonkanArabia’s business divisions.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MILESTONES.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex items-start gap-4"
              >
                <div className="h-12 w-12 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
                  <item.icon className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    {item.badge}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <PlaceholderNotice
          title="Founding History Narrative Expansion"
          message="Detailed founder biography entries, exact year-by-year revenue/guest metrics, and board announcements will be populated only upon receipt of official company-verified copy from KonkanArabia executive management."
        />

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              Plan Your Next Journey With KonkanArabia
            </h2>
            <p className="text-slate-200 text-sm sm:text-base">
              Explore tailored packages, partner hotels, and fleet solutions backed by registered tourism operations across India and UAE.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/destinations">
              <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
                Explore Packages
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-xl px-6">
                Contact Our Team
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
