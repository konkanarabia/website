import dbConnect, { isMongoConfigured } from "@/lib/mongodb";
import { unstable_noStore as noStore } from "next/cache";
import Hospitality from "@/lib/models/Hospitality";
import Restaurant from "@/lib/models/Restaurant";
import Event from "@/lib/models/Event";
import SpecializedServicesClient from "./specialized-services-client";

export default async function SpecializedServices() {
  noStore(); // Always fetch fresh data — no static cache
  let stay: any = null;
  let food: any = null;
  let eventDoc: any = null;

  if (isMongoConfigured()) {
    try {
      await dbConnect();
      // Fetch up to 1 item from each managed division for the homepage spotlight
      [stay] = await Hospitality.find().sort({ id: 1 }).limit(1).lean();
      [food] = await Restaurant.find().sort({ id: 1 }).limit(1).lean();
      [eventDoc] = await Event.find().sort({ id: 1 }).limit(1).lean();
    } catch {
      // Fallback safely if MongoDB is unreachable at build or request time.
    }
  }

  const services = [];
  if (stay) {
    services.push({
      id: String(stay.id || stay._id),
      name: String(stay.name || ''),
      type: 'hospitality',
      title: 'Hospitality & Hotel Stays',
      description: String(stay.description || ''),
      image: stay.image ? String(stay.image) : undefined,
      features: Array.isArray(stay.features) ? stay.features.map(String) : [],
      link: `/hospitality/${stay.id || stay._id}`,
    });
  }
  if (food) {
    const rawFoodImage = food.image ? String(food.image) : '';
    const foodImage =
      !rawFoodImage || rawFoodImage.includes('siddhivinayak-resort')
        ? '/hero/hero-coastal-dining.webp'
        : rawFoodImage;
    services.push({
      id: String(food.id || food._id),
      name: String(food.name || ''),
      type: 'restaurants',
      title: 'Food, Theme Restaurants & Bar',
      description: String(food.description || ''),
      image: foodImage,
      features: Array.isArray(food.features) ? food.features.map(String) : [],
      link: `/restaurants/${food.id || food._id}`,
    });
  }

  services.push({
    id: eventDoc ? String(eventDoc.id || eventDoc._id) : 'event-management-bar',
    type: 'events',
    name: eventDoc?.name ? String(eventDoc.name) : 'Weddings, Theme Dining & Corporate Events',
    title: 'Theme Bars & Event Management',
    description: eventDoc?.description
      ? String(eventDoc.description)
      : 'Turnkey wedding planning, corporate MICE offsites, beachfront banquets, theme restaurant lounges, and dedicated guest logistics across Goa and Dubai.',
    image: eventDoc?.image ? String(eventDoc.image) : '/services/Event Management.webp',
    features:
      eventDoc && Array.isArray(eventDoc.features) && eventDoc.features.length > 0
        ? eventDoc.features.map(String)
        : ['Destination Weddings', 'Corporate MICE', 'Theme Dining & Bar', 'Managed Venues'],
    link: eventDoc ? `/events/${eventDoc.id || eventDoc._id}` : '/events',
  });

  return <SpecializedServicesClient services={services} />;
}
