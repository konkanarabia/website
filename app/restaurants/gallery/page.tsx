import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Restaurant & Culinary Gallery',
  description:
    'Visual highlights from Mumbai to Malabar Food Express, Konkan Swad, coastal dining tables, and resort hospitality cuisines.',
  alternates: { canonical: '/restaurants/gallery' },
};

const FOOD_PHOTOS = [
  { src: '/showcase_food.jpg', title: 'Signature Coastal Gastronomy', place: 'KonkanArabia Culinary' },
  { src: '/services/franchise/cst-mumbai-food.webp', title: 'Mumbai Coastal Classics', place: 'CST Mumbai Inspiration' },
  { src: '/services/franchise/sindhudurg-food.webp', title: 'Sindhudurg Malvani Traditions', place: 'Konkan Coast' },
  { src: '/services/franchise/madgaon-food.webp', title: 'Goan Spice & Curry Heritage', place: 'Madgaon, Goa' },
  { src: '/services/franchise/mangaluru-food.webp', title: 'Mangaluru Coastal Notes', place: 'Karnataka Coast' },
  { src: '/services/franchise/ernakulam-food.webp', title: 'Malabar Culinary Finishing', place: 'Ernakulam, Kerala' },
  { src: '/hospitality/la-casa-royale/terrace-restaurant.webp', title: 'Terrace Resort Dining', place: 'Goa Hospitality' },
  { src: '/hospitality/la-casa-royale/dining-tables.webp', title: 'Guest Table Setting', place: 'Resort Dining' },
];

export default function RestaurantGalleryPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Culinary Visuals"
        title="Restaurant &"
        highlight="Cuisine Gallery"
        description="Explore the visual heritage of Mumbai to Malabar Food Express, Konkan Swad, and resort dining ambiance."
        breadcrumbs={[
          { label: 'Restaurants', href: '/restaurants' },
          { label: 'Gallery', href: '/restaurants/gallery' },
        ]}
        imageSrc="/services/mumbai-to-malabar-express.webp"
        actions={[
          { label: 'Reserve a Table', href: '/restaurants/reservations' },
          { label: 'Dining Franchise', href: '/franchise', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FOOD_PHOTOS.map((item) => (
            <div key={item.title} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
              <div className="relative h-52 w-full bg-slate-100">
                <Image src={item.src} alt={item.title} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-bold uppercase text-amber-700">{item.place}</p>
                <h2 className="font-serif font-bold text-slate-900 text-base mt-0.5">{item.title}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/restaurants/order">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl px-8 h-12">
              Inquire About Group Dining or Catering
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
