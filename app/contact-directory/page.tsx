import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Building2,
  Car,
  Clock,
  ExternalLink,
  Globe,
  Hotel,
  Mail,
  MapPin,
  Phone,
  Plane,
  Utensils,
} from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { COMPANY_INFO, OFFICE_LOCATIONS } from '@/lib/corporate-data';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Contact Directory',
  description:
    'Verified regional office addresses, 24/7 Goa PedneCar fleet helpline, Navi Mumbai Corporate HQ, Malvan Registered Office, Dubai office, and division enquiry desks.',
  alternates: { canonical: '/contact-directory' },
};

const DIVISION_DESKS = [
  {
    division: 'Holiday Packages & Custom Tours',
    description: 'Domestic India & international tour planning, honeymoon, family & group quotes.',
    contact: COMPANY_INFO.phones.indiaPrimary,
    email: COMPANY_INFO.emails.primary,
    href: '/enquiry',
    cta: 'Holiday Enquiry',
    icon: Globe,
  },
  {
    division: 'PedneCar — Goa Fleet & Airport Transfers',
    description: 'Yellow-plate tourist taxis, Toyota Rumion MUVs, Tempo Travelers & MOPA/GOI pickups.',
    contact: COMPANY_INFO.phones.pednecarGoa,
    email: COMPANY_INFO.emails.primary,
    href: '/enquiry/vehicle-rental',
    cta: 'Book Vehicle',
    icon: Car,
  },
  {
    division: 'Hotels, Resorts & Property Stays',
    description: 'Room reservations, Siddhivinayak Devbag, La Casa Royale & coastal hospitality stays.',
    contact: COMPANY_INFO.phones.indiaPrimary,
    email: COMPANY_INFO.emails.primary,
    href: '/enquiry/hospitality',
    cta: 'Stay Enquiry',
    icon: Hotel,
  },
  {
    division: 'Visa Assistance & Documentation',
    description: 'UAE / Dubai tourist visas, international visa file preparation and status support.',
    contact: COMPANY_INFO.phones.uaePrimary,
    email: COMPANY_INFO.emails.secondary,
    href: '/enquiry/visa-services',
    cta: 'Visa Enquiry',
    icon: Plane,
  },
  {
    division: 'Events, Corporate & Destination Weddings',
    description: 'Managed corporate retreats, MICE logistics, and coastal wedding planning.',
    contact: COMPANY_INFO.phones.indiaPrimary,
    email: COMPANY_INFO.emails.primary,
    href: '/enquiry/event-management',
    cta: 'Event Enquiry',
    icon: Building2,
  },
  {
    division: 'Culinary Outlets & Franchise Desk',
    description: 'Mumbai to Malabar Food Express, Konkan Swad & B2B hospitality franchise enquiries.',
    contact: COMPANY_INFO.phones.indiaSecondary,
    email: COMPANY_INFO.emails.primary,
    href: '/franchise',
    cta: 'Franchise Desk',
    icon: Utensils,
  },
];

export default function ContactDirectoryPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Multi-Region Helpdesk"
        title="Contact &"
        highlight="Office Directory"
        description="Direct routing across our Navi Mumbai Corporate HQ, Malvan Registered Office, Mapusa Goa Fleet Hub, Dubai Desk, and European Coordination Channel."
        breadcrumbs={[
          { label: 'Resources', href: '/contact-directory' },
          { label: 'Contact Directory', href: '/contact-directory' },
        ]}
        actions={[
          { label: 'Open Contact Form', href: '/contact' },
          { label: 'Start an Enquiry', href: '/enquiry', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-16">
        <section className="space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Verified Global & Regional Offices
            </h2>
            <p className="text-slate-600 mt-1">
              Official addresses and telephone numbers verified from KonkanArabia corporate records.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OFFICE_LOCATIONS.map((office) => (
              <div
                key={office.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    {office.region}
                  </span>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-slate-900">
                      {office.title}
                    </h3>
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mt-0.5">
                      {office.designation}
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-slate-600 pt-1">
                    <MapPin className="h-4 w-4 text-[#0066a1] shrink-0 mt-1" />
                    <span className="leading-relaxed">{office.address}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-slate-600">
                    <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{office.hours}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2 text-sm">
                  <div className="flex flex-wrap gap-3">
                    {office.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 font-bold text-slate-800 hover:text-[#0066a1]"
                      >
                        <Phone className="h-3.5 w-3.5 text-amber-600" />
                        <span>{phone}</span>
                      </a>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`mailto:${office.email}`}
                      className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0066a1] break-all"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#0066a1]" />
                      <span>{office.email}</span>
                    </a>
                    {'mapUrl' in office && office.mapUrl && (
                      <a
                        href={office.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0066a1] hover:underline"
                      >
                        <span>Maps</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Division Enquiry Desks
            </h2>
            <p className="text-slate-600 mt-1">
              Connect directly with the business division handling your travel, fleet, resort, visa, or franchise request.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DIVISION_DESKS.map((desk) => (
              <div
                key={desk.division}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 flex flex-col justify-between space-y-5 hover:shadow-lift transition-shadow"
              >
                <div className="space-y-3">
                  <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center">
                    <desk.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-slate-900">
                    {desk.division}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {desk.description}
                  </p>
                </div>
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-700">
                    Direct Line: {desk.contact}
                  </p>
                  <Link href={desk.href} className="block">
                    <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-semibold rounded-xl">
                      {desk.cta}
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
