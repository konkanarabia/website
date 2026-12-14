import type { Metadata } from 'next';
import ItemList from "../components/item-list";
import { getRestaurants } from "../actions/restaurants";

// Rendered at build time and re-rendered at most every 5 minutes. Without
// MONGO_URI (CI, local builds) the getter returns [] and the page builds empty.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Food & Beverages, Theme Restaurants & Bar | Konkan Swad',
  description: 'Savor authentic Malvani and Goan coastal cuisine, theme restaurant experiences, and beverage hospitality across our managed dining venues.',
  alternates: { canonical: '/restaurants' },
};

export default async function RestaurantsPage() {
  const restaurants = await getRestaurants();
  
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
    </div>
  );
}
