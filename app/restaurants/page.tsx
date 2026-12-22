import type { Metadata } from 'next';
import ItemList from "../components/item-list";
import { KonkanSwadBanner, KonkanSwadMenuCardsStrip } from "@/components/site/KonkanSwadShowcase";
import { getRestaurants } from "../actions/restaurants";
import { KONKAN_SWAD_RESTAURANT } from "@/lib/corporate-data";

// Rendered at build time and re-rendered at most every 5 minutes. Without
// MONGO_URI (CI, local builds) the getter returns [] and the page falls back cleanly.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Food & Beverages, Theme Restaurants & Bar | Konkan Swad',
  description: 'Savor authentic Malvani and Goan coastal cuisine, theme restaurant experiences, and beverage hospitality across our managed dining venues.',
  alternates: { canonical: '/restaurants' },
};

function isLegacyKonkanSwadImage(src: string): boolean {
  return !src || src.includes('siddhivinayak-resort') || src.includes('hero-coastal-dining');
}

export default async function RestaurantsPage() {
  const rawRestaurants = await getRestaurants();
  const list = rawRestaurants.length > 0 ? rawRestaurants : [KONKAN_SWAD_RESTAURANT];
  const restaurants = list.map((item: any) => {
    const isKonkanSwad =
      Number(item.id) === 1 || String(item.name || '').toLowerCase().includes('konkan swad');
    const rawImg = String(item.image || '');
    return {
      ...item,
      name: isKonkanSwad ? KONKAN_SWAD_RESTAURANT.name : item.name,
      badge: item.badge || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.badge : undefined),
      location: item.location || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.location : undefined),
      image:
        isKonkanSwad && isLegacyKonkanSwadImage(rawImg)
          ? KONKAN_SWAD_RESTAURANT.image
          : rawImg,
      mapUrl: item.mapUrl || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.mapUrl : undefined),
    };
  });
  
  return (
    <div className="bg-slate-50 min-h-screen pt-24 pb-20">
      <ItemList 
        items={JSON.parse(JSON.stringify(restaurants))}
        category="restaurants"
        title="Food & Beverages, Theme Restaurants & Bar"
        description="A culinary journey along India’s western coast—featuring Konkan Swad authentic Malvani & Goan cuisine, theme dining concepts, and curated beverage hospitality."
        icon="Utensils"
        accentColor="text-red-600"
      />
      <div className="container mx-auto px-4 mt-4 space-y-16">
        <KonkanSwadBanner
          ctaHref="/restaurants/1#menu"
          ctaLabel="View Full Menu & Dishes"
        />
        <KonkanSwadMenuCardsStrip menuHref="/restaurants/1#menu" />
      </div>
    </div>
  );
}
