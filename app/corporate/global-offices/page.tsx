import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { OFFICE_LOCATIONS } from '@/lib/corporate-data';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Global Offices & Regional Desks',
  description:
    'Locate KonkanArabia Hospitality Group offices in Vashi (Navi Mumbai), Malvan (Sindhudurg), Mapusa (Goa), Al Barsha 1 (Dubai), and European coordination.',
  alternates: { canonical: '/corporate/global-offices' },
};

export default function GlobalOfficesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Multi-Country Footprint"
        title="Global Offices &"
        highlight="Operating Desks"
        description="Our verified operational network bridging Konkan, Goa, Navi Mumbai, Dubai UAE, and European partner cities."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Global Offices', href: '/corporate/global-offices' },
        ]}
        actions={[
          { label: 'Send General Enquiry', href: '/contact' },
          { label: 'Division Helplines', href: '/contact-directory', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {OFFICE_LOCATIONS.map((office) => (
            <div key={office.id} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  {office.region}
                </span>
                <Building2 className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-xl font-serif font-bold text-slate-900">{office.title}</h2>
                <p className="text-xs font-bold uppercase text-amber-700 mt-0.5">{office.designation}</p>
              </div>
              <p className="text-sm text-slate-600 flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#0066a1] shrink-0 mt-1" />
                <span>{office.address}</span>
              </p>
              <p className="text-sm text-slate-600 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                <span>{office.hours}</span>
              </p>
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-sm font-semibold">
                {office.phones.map((p) => (
                  <a key={p} href={`tel:${p.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1 text-slate-800 hover:text-[#0066a1]">
                    <Phone className="h-3.5 w-3.5 text-amber-600" />
                    <span>{p}</span>
                  </a>
                ))}
                <a href={`mailto:${office.email}`} className="inline-flex items-center gap-1 text-[#0066a1] hover:underline break-all">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{office.email}</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/contact">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Message Our Regional Team
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
