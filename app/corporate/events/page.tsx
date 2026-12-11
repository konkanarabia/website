import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';
import { getEvents } from '@/app/actions/events';
import { imageOrFallback } from '@/lib/images';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Corporate Events, Conferences & MICE',
  description:
    'End-to-end corporate retreats, conferences, dealer incentives, and destination galas managed across Konkan, Goa, Mumbai, and Dubai.',
  alternates: { canonical: '/corporate/events' },
};

export default async function CorporateEventsPage() {
  const events: any[] = await getEvents();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="MICE & Executive Retreats"
        title="Corporate Events &"
        highlight="Conferences"
        description="Turnkey hospitality logistics covering venue buyouts, conference AV coordination, delegate flights, PedneCar fleet shuttles, and gala dinners."
        breadcrumbs={[
          { label: 'Corporate', href: '/corporate' },
          { label: 'Corporate Events', href: '/corporate/events' },
        ]}
        imageSrc="/services/Event Management.webp"
        actions={[
          { label: 'Plan Corporate Event', href: '/enquiry/event-management' },
          { label: 'Destination Weddings', href: '/holidays/destination-weddings', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            'Leadership Offsites & Strategy Summits',
            'Dealer & Channel Partner Incentive Tours',
            'Product Launches, Galas & Resort Buyouts',
          ].map((item) => (
            <div key={item} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#0066a1] shrink-0" />
              <span className="font-bold text-slate-800 text-sm sm:text-base">{item}</span>
            </div>
          ))}
        </div>

        <section className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Event Packages Portfolio ({events.length})
            </h2>
            <Link href="/events">
              <Button variant="outline" className="rounded-xl">View All Event Listings</Button>
            </Link>
          </div>

          {events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((ev) => (
                <article key={ev.id} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative h-52 w-full bg-slate-100">
                      <Image src={imageOrFallback(ev.image)} alt={ev.name} fill className="object-cover" />
                    </div>
                    <div className="p-6 space-y-2">
                      <h3 className="text-xl font-serif font-bold text-slate-900">{ev.name}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2">{ev.description}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                    <Link href={`/events/${ev.id}`}>
                      <Button size="sm" className="bg-[#004e7c] text-white rounded-xl">
                        View Package <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-serif font-bold text-slate-900">Request Custom MICE Proposal</h3>
                <p className="text-sm text-slate-600">Submit guest headcount, city, and dates for a custom corporate event plan.</p>
              </div>
              <Link href="/enquiry/event-management">
                <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
                  Event Enquiry Desk
                </Button>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
