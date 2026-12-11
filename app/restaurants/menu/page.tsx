import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Coastal Culinary Menu & Concepts',
  description:
    'Explore Konkan, Malvani, Goan, Mangalore, and Malabar culinary categories showcased across KonkanArabia dining venues.',
  alternates: { canonical: '/restaurants/menu' },
};

const CULINARY_REGIONS = [
  {
    region: 'Mumbai & North Konkan Heritage',
    highlights: ['Classic Coastal Starters', 'Masala Roast & Breads', 'Kokan Sherbets & Coolers'],
  },
  {
    region: 'Sindhudurg & Malvani Classics',
    highlights: ['Traditional Malvani Curries', 'Sol Kadhi', 'Coastal Vegetarian Thalis & Kombdi Vade'],
  },
  {
    region: 'Goa, Mangalore & Ernakulam Trail',
    highlights: ['Goan Cafreal & Vindaloo Traditions', 'Ghee Roast & Neer Dosa Influences', 'Malabar Rice & Spiced Coastal Platters'],
  },
];

export default function RestaurantMenuPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Mumbai to Malabar • Konkan Swad"
        title="Culinary"
        highlight="Menu Showcase"
        description="Regional coastal dishes celebrating the flavors stretching from CST Mumbai through Sindhudurg, Goa, Mangaluru, and Kerala."
        breadcrumbs={[
          { label: 'Restaurants', href: '/restaurants' },
          { label: 'Menu', href: '/restaurants/menu' },
        ]}
        imageSrc="/services/mumbai-to-malabar-express.webp"
        actions={[
          { label: 'Reserve a Table', href: '/restaurants/reservations' },
          { label: 'Group / Event Catering Enquiry', href: '/restaurants/order', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-16 space-y-10">
        <PlaceholderNotice
          title="Seasonal & Location-Specific Menu Pricing"
          message="Dish availability and exact outlet menu tariffs vary by coastal catch season, outlet format (QSR vs Fine Dine), and resort venue. Sample culinary pillars are listed below with live prices excluded until verified venue cards are published by management."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CULINARY_REGIONS.map((item) => (
            <div key={item.region} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
              <h2 className="text-xl font-serif font-bold text-[#004e7c] border-b border-slate-100 pb-3">
                {item.region}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700 font-medium list-disc pl-4">
                {item.highlights.map((dish) => (
                  <li key={dish}>{dish}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Interested in Food Ordering or Franchise Formats?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Submit bulk event catering requests or inspect express franchise opportunities.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/restaurants/order">
              <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl">
                Ordering Enquiry
              </Button>
            </Link>
            <Link href="/franchise">
              <Button variant="secondary" className="bg-white/10 text-white border border-white/25 rounded-xl">
                Franchise
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
