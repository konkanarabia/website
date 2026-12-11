import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  Globe2,
  Handshake,
  Landmark,
  MapPin,
  Presentation,
  Scale,
} from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Corporate & International Business',
  description:
    'Enterprise travel management, corporate MICE events, B2B hospitality alliances, European joint ventures, investor desk, and global offices of KonkanArabia Group.',
  alternates: { canonical: '/corporate' },
};

const CORPORATE_PILLARS = [
  {
    title: 'Corporate Travel Desk',
    desc: 'GST-compliant business travel, executive flights, Dubai logistics & hotel contracting.',
    href: '/corporate/travel',
    icon: Briefcase,
  },
  {
    title: 'Corporate Events & MICE',
    desc: 'Conferences, dealer meets, annual offsites & coastal resort buyouts.',
    href: '/corporate/events',
    icon: Presentation,
  },
  {
    title: 'Destination Weddings',
    desc: 'Coastal Konkan, Goa & heritage resort celebrations with end-to-end guest hospitality.',
    href: '/holidays/destination-weddings',
    icon: Building2,
  },
  {
    title: 'B2B Partnerships',
    desc: 'Trade alliances for DMCs, travel agents, fleet operators & independent hotels.',
    href: '/corporate/partnerships',
    icon: Handshake,
  },
  {
    title: 'International Partnerships',
    desc: 'Cross-border operations between India, KonkanArabia Tourism LLC (Dubai) & Asia.',
    href: '/corporate/international',
    icon: Globe2,
  },
  {
    title: 'Joint Ventures',
    desc: 'European corridor × Travel Studio by Eva Pérez & regional property development.',
    href: '/corporate/joint-ventures',
    icon: Handshake,
  },
  {
    title: 'Investor Relations',
    desc: 'Verified statutory structure & capital project desk (private briefs via NDA).',
    href: '/corporate/investor-relations',
    icon: Landmark,
  },
  {
    title: 'Corporate Governance',
    desc: 'Statutory compliance across MCA CIN, GSTIN, state tourism licenses & NIDHI.',
    href: '/corporate/governance',
    icon: Scale,
  },
  {
    title: 'Global Offices',
    desc: 'Navi Mumbai Corporate HQ, Malvan Reg Office, Mapusa Fleet Hub, Dubai & Europe desks.',
    href: '/corporate/global-offices',
    icon: MapPin,
  },
];

export default function CorporateHubPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Enterprise & B2B Division"
        title="Corporate &"
        highlight="International Business"
        description="Structured enterprise travel, MICE events, global DMC alliances, European joint ventures, and governance across India, the UAE, and Europe."
        breadcrumbs={[{ label: 'Corporate', href: '/corporate' }]}
        imageSrc="/partners/europe-jv-hero.webp"
        actions={[
          { label: 'B2B Partnerships', href: '/corporate/partnerships' },
          { label: 'Europe Joint Venture', href: '/europe-joint-venture', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORPORATE_PILLARS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift p-6 space-y-3 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] group-hover:bg-[#004e7c] group-hover:text-white flex items-center justify-center transition-colors">
                  <item.icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-serif font-bold text-slate-900 group-hover:text-[#0066a1]">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <span className="text-xs font-bold text-[#0066a1] pt-2 inline-block">
                Explore →
              </span>
            </Link>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Require a Dedicated B2B / Enterprise Desk?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Connect directly with Navi Mumbai HQ or KonkanArabia Tourism LLC Dubai.
            </p>
          </div>
          <Link href="/contact-directory">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              Contact Regional Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
