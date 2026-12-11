import type { Metadata } from 'next';
import EnquiryForm from '../components/enquiry-form';

export const metadata: Metadata = {
  title: 'Plan Your Trip & Holiday Enquiry',
  description:
    'Request a custom travel itinerary, Goa PedneCar cab booking, resort reservation, or visa consultation with KonkanArabia Hospitality Group.',
  alternates: { canonical: '/enquiry' },
};

export default function EnquiryPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-primary text-center">Plan Your Dream Trip</h1>
        <p className="text-lg mb-8 text-gray-600 text-center">Fill out the form below and our travel experts will create a personalized itinerary just for you.</p>
        <EnquiryForm />
      </div>
    </div>
  )
}

