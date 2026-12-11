import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, PhoneCall } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { getVehicles } from '@/app/actions/vehicles';
import { imageOrFallback } from '@/lib/images';

interface PedneCarDivisionViewProps {
  slug: string;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  highlights: string[];
  routeExamples?: { route: string; note: string }[];
}

const PEDNECAR_SUBNAV = [
  { label: 'Goa Hub Overview', href: '/pednecar' },
  { label: 'Vehicle Fleet', href: '/pednecar/fleet' },
  { label: 'Taxi Services', href: '/pednecar/taxi-services' },
  { label: 'Airport Transfers', href: '/pednecar/airport-transfers' },
  { label: 'One-Way Taxi', href: '/pednecar/one-way' },
  { label: 'Round-Trip Taxi', href: '/pednecar/round-trip' },
  { label: 'Outstation', href: '/pednecar/outstation' },
  { label: 'Hourly Rental', href: '/pednecar/hourly-rental' },
  { label: 'Fare Calculator', href: '/pednecar/fare-calculator' },
  { label: 'Corporate Fleet', href: '/pednecar/corporate' },
  { label: 'Fleet Partner', href: '/pednecar/fleet-partner' },
  { label: 'Driver Careers', href: '/pednecar/driver-careers' },
];

export default async function PedneCarDivisionView({
  slug,
  badge,
  title,
  highlight,
  description,
  highlights,
  routeExamples = [],
}: PedneCarDivisionViewProps) {
  const vehicles: any[] = await getVehicles();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge={badge}
        title={title}
        highlight={highlight}
        description={description}
        breadcrumbs={[
          { label: 'PedneCar Goa Fleet', href: '/pednecar' },
          { label: `${title} ${highlight}`.trim(), href: `/pednecar/${slug}` },
        ]}
        imageSrc="/vehicles/pednecar-hero-banner.jpg"
        actions={[
          { label: 'Book Vehicle Enquiry', href: '/enquiry/vehicle-rental' },
          { label: 'Estimate Fare', href: '/pednecar/fare-calculator', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-12 space-y-12">
        <nav aria-label="PedneCar transport services" className="flex flex-wrap gap-2">
          {PEDNECAR_SUBNAV.map((item) => {
            const active = item.href === `/pednecar/${slug}`;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#004e7c] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0066a1]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.map((item) => (
            <div
              key={item}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-start gap-3"
            >
              <CheckCircle2 className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-slate-800">{item}</p>
            </div>
          ))}
        </section>

        {routeExamples.length > 0 && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Popular Service Routes &amp; Coverage
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routeExamples.map((r) => (
                <div
                  key={r.route}
                  className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{r.route}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{r.note}</p>
                  </div>
                  <Link
                    href="/enquiry/vehicle-rental"
                    className="text-xs font-bold text-[#0066a1] hover:underline shrink-0"
                  >
                    Quote →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Available PedneCar &amp; Partner Fleet ({vehicles.length})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Licensed tourist vehicles stationed in Mapusa, Goa serving North Goa, South Goa, MOPA, and Dabolim.
              </p>
            </div>
            <Link href="/vehicles">
              <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c]">
                All Vehicles
              </Button>
            </Link>
          </div>

          {vehicles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((veh) => (
                <article
                  key={veh.id || veh._id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-52 w-full bg-slate-100">
                      <Image
                        src={imageOrFallback(veh.image)}
                        alt={veh.name || 'PedneCar fleet vehicle'}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <h3 className="text-xl font-serif font-bold text-slate-900">
                        {veh.name}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {veh.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                    {veh.priceMin ? (
                      <Price amount={veh.priceMin} sourceCurrency="INR" showConversion={true} className="font-bold text-slate-900" />
                    ) : (
                      <span className="text-sm font-bold text-slate-700">On Request</span>
                    )}
                    <Link href={`/vehicles/${veh.id}`}>
                      <Button size="sm" className="bg-[#004e7c] text-white rounded-xl">
                        Details <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-slate-900">
                  Toyota Rumion 7-Seater &amp; Tempo Travelers Ready in Goa
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Head Office: Flat No. 203, Magic Marvel, Peddem, Mapusa, Goa 403507.
                </p>
              </div>
              <a href="tel:+918625807465">
                <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                  <PhoneCall className="h-4 w-4 mr-2" />
                  +91 86258 07465
                </Button>
              </a>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
