import type { Metadata } from 'next';
import dbConnect from "@/lib/mongodb";
import Vehicle from "@/lib/models/Vehicle";
import { notFound } from "next/navigation";
import { parseItemId } from "@/lib/route-id";
import DetailClient from "@/app/components/detail-client";
import { getItemDetailSchema, getBreadcrumbSchema } from "@/lib/structured-data";
import { jsonLd } from '@/lib/json-ld';
import { withSanitizedDetails } from '@/lib/sanitize';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = parseItemId((await params).id);
  if (id === null) notFound();
  await dbConnect();
  const vehicle = await Vehicle.findOne({ id }).lean();
  if (!vehicle) return { title: 'Vehicle Not Found' };

  const pageTitle = `${vehicle.name} Rental`;
  const title = `${pageTitle} | KonkanArabia Luxury Transport`;
  const description = vehicle.description ? `${vehicle.description.slice(0, 155)}...` : `Rent ${vehicle.name} with professional chauffeur for executive transfers and tourist trips.`;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: `/vehicles/${vehicle.id}`,
    },
    openGraph: {
      title,
      description,
      url: `https://konkanarabiahospitalitygroup.com/vehicles/${vehicle.id}`,
      siteName: 'KonkanArabia Hospitality & Holiday Group',
      images: vehicle.image ? [{ url: vehicle.image, alt: vehicle.name }] : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: vehicle.image ? [vehicle.image] : undefined,
    },
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) notFound();
  await dbConnect();
  const vehicle = await Vehicle.findOne({ id }).lean();
  const allVehicles = await Vehicle.find().select('id name').lean();
  if (!vehicle) notFound();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Vehicle Rentals', url: '/vehicles' },
    { name: vehicle.name, url: `/vehicles/${vehicle.id}` },
  ];

  return (
    <div className="bg-white min-h-screen pt-24">
      {/* Schema.org Product & Breadcrumb */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getItemDetailSchema({
            id: vehicle.id,
            name: vehicle.name,
            description: vehicle.description,
            image: vehicle.image,
            category: 'vehicles',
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
        item={withSanitizedDetails(JSON.parse(JSON.stringify(vehicle)))} 
        allItems={JSON.parse(JSON.stringify(allVehicles))}
        category="vehicles"
        categoryTitle="Vehicle Rentals"
      />
    </div>
  );
}
