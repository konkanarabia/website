import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';
import { getHospitality } from '@/app/actions/hospitality';
import { Button } from '@/components/ui/button';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Room Availability & Stay Enquiry',
  description:
    'Check seasonal availability windows across KonkanArabia coastal resorts and submit verified stay booking dates.',
  alternates: { canonical: '/hospitality/availability' },
};

export default async function HospitalityAvailabilityPage() {
  const properties: any[] = await getHospitality();
  const featured = properties[0] || null;

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Reservations Desk"
        title="Room Availability &"
        highlight="Booking Desk"
        description="Inspect published seasonal check-in windows and request confirmed room blocks for families, couples, and corporate groups."
        breadcrumbs={[
          { label: 'Hospitality', href: '/hospitality' },
          { label: 'Availability', href: '/hospitality/availability' },
        ]}
        imageSrc="/hospitality/la-casa-royale/exterior-twilight.webp"
        actions={[
          { label: 'View Room Types', href: '/hospitality/rooms', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
            <h2 className="text-xl font-serif font-bold text-slate-900">
              {featured ? `${featured.name} Calendar` : 'Live Resort Calendar Preview'}
            </h2>
            <p className="text-sm text-slate-600">
              Select a specific property below or submit custom dates to our Navi Mumbai / property desk for immediate allotment check.
            </p>
            <AvailabilityCalendar
              availableDates={featured?.availableDates}
              blackoutDates={featured?.blackoutDates}
            />
          </div>

          {properties.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
                Property Specific Calendars
              </h3>
              <div className="flex flex-wrap gap-2">
                {properties.map((p) => (
                  <Link key={p.id} href={`/hospitality/${p.id}`}>
                    <Button size="sm" variant="outline" className="rounded-xl">
                      {p.name}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <DivisionEnquiryBox
            title="Check Specific Room Availability"
            subtitle="Mention your desired check-in/check-out dates, room count (Deluxe King, Twin Balcony, or Cottage), and meal plan."
            travelType="hospitality"
            defaultDestination={featured?.name || 'La Casa Royale / Siddhivinayak Devbag'}
            destinationLabel="Preferred Property or Coastal Town *"
            submitLabel="Verify Room Availability"
          />
        </div>
      </div>
    </div>
  );
}
