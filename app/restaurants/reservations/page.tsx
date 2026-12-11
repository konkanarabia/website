import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';

export const metadata: Metadata = {
  title: 'Table Reservations — Dining Division',
  description:
    'Book dine-in tables, family celebrations, or coastal resort dining experiences with KonkanArabia Hospitality Group.',
  alternates: { canonical: '/restaurants/reservations' },
};

export default function RestaurantReservationsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Dine-In Booking"
        title="Table"
        highlight="Reservations"
        description="Request advance lunch or dinner table reservations across our coastal dining concepts and hotel restaurants."
        breadcrumbs={[
          { label: 'Restaurants', href: '/restaurants' },
          { label: 'Table Reservations', href: '/restaurants/reservations' },
        ]}
        imageSrc="/hospitality/la-casa-royale/dining-tables.webp"
        actions={[
          { label: 'Explore Culinary Concepts', href: '/restaurants/locations', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14">
        <DivisionEnquiryBox
          title="Reserve Your Dining Table"
          subtitle="Enter preferred dining date, lunch/dinner slot details in notes, number of guests, and venue preference."
          travelType="food-beverages"
          defaultDestination="La Casa Royale / Konkan Swad Dining"
          destinationLabel="Preferred Venue / City *"
          submitLabel="Request Table Reservation"
        />
      </div>
    </div>
  );
}
