import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import DivisionEnquiryBox from '@/components/site/DivisionEnquiryBox';

export const metadata: Metadata = {
  title: 'Food Ordering & Group Catering Enquiries',
  description:
    'Request group coastal dining boxes, tour party meal bookings, and resort catering orders from KonkanArabia Dining.',
  alternates: { canonical: '/restaurants/order' },
};

export default function RestaurantOrderPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Dining & Catering Desk"
        title="Food Ordering &"
        highlight="Group Catering"
        description="Coordinate group meal pre-orders, corporate lunch boxes, coastal seafood platters, and resort buffet arrangements."
        breadcrumbs={[
          { label: 'Restaurants', href: '/restaurants' },
          { label: 'Food Ordering', href: '/restaurants/order' },
        ]}
        imageSrc="/services/franchise/cst-mumbai-food.webp"
        actions={[
          { label: 'Table Reservations', href: '/restaurants/reservations', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14">
        <DivisionEnquiryBox
          title="Submit Food Ordering / Catering Enquiry"
          subtitle="Specify venue/delivery zone, meal timing, group headcount, and vegetarian / Malvani seafood preferences."
          travelType="food-beverages"
          defaultDestination="Suvarna's Konkan Swad / Coastal Dining"
          destinationLabel="Venue / Delivery Area *"
          submitLabel="Send Food Order Enquiry"
        />
      </div>
    </div>
  );
}
