import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { Button } from '@/components/ui/button';
import { getRestaurants } from '@/app/actions/restaurants';
import { imageOrFallback } from '@/lib/images';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Restaurant Locations — Dining Division',
  description:
    'Explore KonkanArabia dining venues including Suvarna’s Konkan Swad, resort restaurants, and Mumbai to Malabar Food Express corridors.',
  alternates: { canonical: '/restaurants/locations' },
};

const CULINARY_CONCEPTS = [
  {
    name: "Suvarna's Konkan Swad",
    region: 'Konkan / Resort Dining',
    desc: 'Authentic Malvani and coastal heirloom recipes crafted with fresh regional spices and coastal warmth.',
    image: '/services/franchise/sindhudurg-food.webp',
  },
  {
    name: 'Mumbai to Malabar Food Express',
    region: 'Mumbai CST • Sindhudurg • Madgaon • Mangaluru • Ernakulam',
    desc: 'West Coast rail & maritime cuisine celebrating diverse regional coastal flavors in QSR and dine-in formats.',
    image: '/services/franchise/mumbai-to-malabar-food-express-journey-t.webp',
  },
  {
    name: 'La Casa Royale & Resort Dining',
    region: 'Goa & Devbag Beach Resorts',
    desc: 'Relaxed terrace dining and group buffet hosting integrated across our hospitality stays.',
    image: '/hospitality/la-casa-royale/terrace-restaurant.webp',
  },
];

export default async function RestaurantLocationsPage() {
  const liveRestaurants: any[] = await getRestaurants();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Food & Beverages Division"
        title="Restaurant"
        highlight="Locations & Concepts"
        description="From coastal Konkan kitchens to multi-format West Coast culinary corridors inspired by CST Mumbai to Malabar."
        breadcrumbs={[
          { label: 'Restaurants', href: '/restaurants' },
          { label: 'Locations', href: '/restaurants/locations' },
        ]}
        imageSrc="/showcase_food.jpg"
        actions={[
          { label: 'Reserve a Table', href: '/restaurants/reservations' },
          { label: 'Franchise Opportunities', href: '/franchise', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CULINARY_CONCEPTS.map((c) => (
            <div
              key={c.name}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 w-full bg-slate-100">
                  <Image src={c.image} alt={c.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                </div>
                <div className="p-6 space-y-2">
                  <p className="text-xs font-bold text-amber-700 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.region}</span>
                  </p>
                  <h2 className="text-xl font-serif font-bold text-slate-900">{c.name}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{c.desc}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex justify-between">
                <Link href="/restaurants/reservations">
                  <Button size="sm" className="bg-[#004e7c] text-white rounded-xl">Book Table</Button>
                </Link>
                <Link href="/restaurants/menu">
                  <Button size="sm" variant="outline" className="rounded-xl">View Menu Style</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {liveRestaurants.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              Featured Restaurant Venues ({liveRestaurants.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveRestaurants.map((rest) => (
                <article
                  key={rest.id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full bg-slate-100">
                      <Image src={imageOrFallback(rest.image)} alt={rest.name} fill className="object-cover" />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <h3 className="font-serif font-bold text-lg text-slate-900">{rest.name}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2">{rest.description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2">
                    <Link href={`/restaurants/${rest.id}`}>
                      <Button size="sm" variant="outline" className="w-full rounded-xl">
                        View Venue <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
