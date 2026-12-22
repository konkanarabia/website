import type { Metadata } from 'next';
import dbConnect, { isMongoConfigured } from "@/lib/mongodb";
import Restaurant from "@/lib/models/Restaurant";
import { notFound } from "next/navigation";
import { parseItemId } from "@/lib/route-id";
import DetailClient from "@/app/components/detail-client";
import { KonkanSwadMenuSection } from "@/components/site/KonkanSwadShowcase";
import { getItemDetailSchema, getBreadcrumbSchema } from "@/lib/structured-data";
import { jsonLd } from '@/lib/json-ld';
import { withSanitizedDetails } from '@/lib/sanitize';
import { KONKAN_SWAD_RESTAURANT } from '@/lib/corporate-data';

function isLegacyKonkanSwadImage(src: string): boolean {
  return !src || src.includes('siddhivinayak-resort') || src.includes('hero-coastal-dining');
}

function isKonkanSwadRecord(raw: any): boolean {
  return Number(raw?.id) === 1 || String(raw?.name || '').toLowerCase().includes('konkan swad');
}

function normalizeRestaurant(raw: any) {
  if (!raw) return null;
  const isKonkanSwad = isKonkanSwadRecord(raw);
  const rawImg = String(raw.image || '');
  const existingImages = Array.isArray(raw.images) ? raw.images.filter(Boolean) : [];
  return {
    ...raw,
    name: isKonkanSwad ? KONKAN_SWAD_RESTAURANT.name : raw.name,
    badge: raw.badge || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.badge : undefined),
    location: raw.location || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.location : undefined),
    address: raw.address || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.address : undefined),
    image:
      isKonkanSwad && isLegacyKonkanSwadImage(rawImg)
        ? KONKAN_SWAD_RESTAURANT.image
        : rawImg,
    images:
      existingImages.length > 0
        ? existingImages
        : isKonkanSwad
          ? [...KONKAN_SWAD_RESTAURANT.images]
          : [],
    mapUrl: raw.mapUrl || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.mapUrl : undefined),
    features:
      Array.isArray(raw.features) && raw.features.length > 0
        ? raw.features
        : isKonkanSwad
          ? [...KONKAN_SWAD_RESTAURANT.features]
          : [],
    whyChooseUs:
      Array.isArray(raw.whyChooseUs) && raw.whyChooseUs.length > 0
        ? raw.whyChooseUs
        : isKonkanSwad
          ? [...KONKAN_SWAD_RESTAURANT.whyChooseUs]
          : [],
    pricing:
      Array.isArray(raw.pricing) && raw.pricing.length > 0
        ? raw.pricing
        : isKonkanSwad
          ? [...KONKAN_SWAD_RESTAURANT.pricing]
          : [],
    availabilityNotes:
      raw.availabilityNotes ||
      (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.availabilityNotes : undefined),
    details:
      raw.details || (isKonkanSwad ? KONKAN_SWAD_RESTAURANT.details : ''),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = parseItemId((await params).id);
  if (id === null) notFound();
  let dbRes: any = null;
  if (isMongoConfigured()) {
    try {
      await dbConnect();
      dbRes = await Restaurant.findOne({ id }).lean();
    } catch {
      dbRes = null;
    }
  }
  const res = normalizeRestaurant(
    dbRes || (id === 1 ? KONKAN_SWAD_RESTAURANT : null),
  );
  if (!res) return { title: 'Restaurant Not Found' };

  const pageTitle = `${res.name} | Authentic Malvani & Coastal Dining`;
  const title = `${pageTitle} | KonkanArabia`;
  const description = res.description ? `${res.description.slice(0, 155)}...` : `Savor fresh seafood and traditional coastal recipes at ${res.name} with KonkanArabia.`;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: `/restaurants/${res.id}`,
    },
    openGraph: {
      title,
      description,
      url: `https://konkanarabiahospitalitygroup.com/restaurants/${res.id}`,
      siteName: 'KonkanArabia Hospitality & Holiday Group',
      images: res.image ? [{ url: res.image, alt: res.name }] : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: res.image ? [res.image] : undefined,
    },
  };
}

export default async function RestaurantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) notFound();
  let dbRes: any = null;
  let allRes: any[] = [];
  if (isMongoConfigured()) {
    try {
      await dbConnect();
      dbRes = await Restaurant.findOne({ id }).lean();
      allRes = await Restaurant.find().select('id name').lean();
    } catch {
      dbRes = null;
      allRes = [];
    }
  }
  const res = normalizeRestaurant(
    dbRes || (id === 1 ? KONKAN_SWAD_RESTAURANT : null),
  );
  if (!res) notFound();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Food & Restaurants', url: '/restaurants' },
    { name: res.name, url: `/restaurants/${res.id}` },
  ];

  return (
    <div className="bg-white min-h-screen pt-24">
      {/* Schema.org FoodEstablishment & Breadcrumb */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getItemDetailSchema({
            id: res.id,
            name: res.name,
            description: res.description,
            image: res.image,
            images: res.images,
            address: res.address,
            phone: res.phone,
            mapUrl: res.mapUrl,
            category: 'restaurants',
          })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getBreadcrumbSchema(breadcrumbs)),
        }}
      />
      <DetailClient 
        item={withSanitizedDetails(JSON.parse(JSON.stringify(res)))} 
        allItems={JSON.parse(JSON.stringify(allRes.length > 0 ? allRes : [{ id: res.id, name: res.name }]))}
        category="restaurants"
        categoryTitle="Food, Theme Restaurants & Bar"
      />
      {isKonkanSwadRecord(res) && <KonkanSwadMenuSection />}
    </div>
  );
}
