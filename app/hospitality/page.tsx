import type { Metadata } from 'next';
import ItemList from "../components/item-list";
import UpcomingProjectShowcase from "../components/upcoming-project-showcase";
import { getHospitality } from "../actions/hospitality";

// Rendered at build time and re-rendered at most every 5 minutes. Without
// MONGO_URI (CI, local builds) the getter returns [] and the page builds empty.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Premium Stays & Resorts',
  description: 'Discover luxury beach resorts, boutique stays, and our upcoming 4-star eco-luxury project Resort SuvarnKonkan Palace in Konkan.',
  alternates: { canonical: '/hospitality' },
};

export default async function HospitalityPage() {
  const hospitality = await getHospitality();
  const suvarnKonkan = hospitality.find((h: { name?: string }) =>
    /suvarnkonkan/i.test(h?.name || ''),
  );
  
  return (
    <main className="bg-slate-50 min-h-screen pt-24 pb-20">
      <ItemList 
        items={JSON.parse(JSON.stringify(hospitality))}
        category="hospitality"
        title="Hospitality & Stays"
        description="Experience a stay that feels like home. Our managed resorts and hotels offer the perfect blend of natural beauty, local culture, and modern premium amenities."
        icon="Hotel"
        accentColor="text-amber-600"
      />
      <UpcomingProjectShowcase
        detailHref={suvarnKonkan?.id ? `/hospitality/${suvarnKonkan.id}` : undefined}
      />
    </main>
  );
}
