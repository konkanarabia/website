import dbConnect, { isMongoConfigured } from "@/lib/mongodb";
import { unstable_noStore as noStore } from "next/cache";
import Hospitality from "@/lib/models/Hospitality";
import Restaurant from "@/lib/models/Restaurant";
import Event from "@/lib/models/Event";
import { KONKAN_SWAD_RESTAURANT } from "@/lib/corporate-data";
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
  const rawFoodImage = food?.image ? String(food.image) : '';
  const foodImage =
    !rawFoodImage ||
    rawFoodImage.includes('siddhivinayak-resort') ||
    rawFoodImage.includes('hero-coastal-dining')
      ? KONKAN_SWAD_RESTAURANT.image
      : rawFoodImage;
  const foodName = food?.name
    ? String(food.name).replace('The Test Of Konkan', 'The Taste Of Konkan')
    : KONKAN_SWAD_RESTAURANT.name;
  services.push({
    id: food ? String(food.id || food._id) : String(KONKAN_SWAD_RESTAURANT.id),
    name: foodName,
    type: 'restaurants',
    title: 'Food, Theme Restaurants & Bar',
    description: food?.description
      ? String(food.description)
      : KONKAN_SWAD_RESTAURANT.description,
    image: foodImage,
    features:
      food && Array.isArray(food.features) && food.features.length > 0
        ? food.features.map(String)
        : [...KONKAN_SWAD_RESTAURANT.features],
    link: food ? `/restaurants/${food.id || food._id}` : '/restaurants',
    externalUrl: food?.mapUrl ? String(food.mapUrl) : KONKAN_SWAD_RESTAURANT.mapUrl,
    externalLabel: 'View on Google',
  });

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
