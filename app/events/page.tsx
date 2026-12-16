import type { Metadata } from 'next';
import ItemList from "../components/item-list";
import { getEvents } from "../actions/events";

// Rendered at build time and re-rendered at most every 5 minutes. Without
// MONGO_URI (CI, local builds) the getter returns [] and the page builds empty.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Event Management, Theme Bar & Celebrations | KonkanArabia',
  description: 'Memorable events tailored to your vision. From luxury destination weddings and coastal theme dining to corporate retreats, KonkanArabia manages every detail.',
  alternates: { canonical: '/events' },
};

export default async function EventsPage() {
  const events = await getEvents();
  
  return (
    <div className="bg-slate-50 min-h-screen pt-24 pb-20">
      <ItemList 
        items={JSON.parse(JSON.stringify(events))}
        category="events"
        title="Theme Events, Bar Setups & Celebrations"
        description="Crafting unforgettable experiences—from coastal destination weddings and hospitality lounge bar curation to corporate conferences and cultural evenings."
        icon="HeartHandshake"
        accentColor="text-rose-600"
      />
    </div>
  );
}
