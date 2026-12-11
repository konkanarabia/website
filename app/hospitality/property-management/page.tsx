import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, BarChart3, Users, Sparkles } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Hotel & Property Management Services',
  description:
    'Partner with KonkanArabia Hospitality Group for boutique resort management, sales distribution, coastal branding, and operational advisory.',
  alternates: { canonical: '/hospitality/property-management' },
};

export default function PropertyManagementPage() {
  const pillars = [
    {
      title: 'Sales & Multi-Channel Distribution',
      desc: 'Integrate your boutique hotel or coastal villa directly into our domestic, UAE outbound, and European inbound traveler pipelines.',
      icon: BarChart3,
    },
    {
      title: 'Standard Operating Excellence',
      desc: 'Guest reception training, housekeeping QA, food-beverage pairing, and digital booking support.',
      icon: Building2,
    },
    {
      title: 'Integrated Mobility & Dining Ecosystem',
      desc: 'Leverage PedneCar transport connections and coastal dining brand know-how under KonkanArabia Group.',
      icon: Users,
    },
    {
      title: 'Pre-Opening Coastal Development Advisory',
      desc: 'From layout concepting and statutory tourism registrations (MTDC / Goa Tourism / NIDHI) to grand launch.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="B2B Hospitality Asset Services"
        title="Property &"
        highlight="Resort Management"
        description="Structured operations, guest pipeline distribution, and brand management solutions for boutique resorts and coastal hotels across India."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Property Management', href: '/hospitality/property-management' },
        ]}
        imageSrc="/hospitality/la-casa-royale/evening-grounds-aerial.webp"
        actions={[
          { label: 'List Your Property', href: '/hospitality/list-your-property' },
          { label: 'Franchise & Partnerships', href: '/franchise', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex items-start gap-4"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
                <p.icon className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-serif font-bold text-slate-900">{p.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Own a Resort, Hotel, or Coastal Villa?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Submit property location and room key count to arrange a management evaluation call.
            </p>
          </div>
          <Link href="/hospitality/list-your-property">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              List Your Property
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
