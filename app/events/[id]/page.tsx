import type { Metadata } from 'next';
import dbConnect from "@/lib/mongodb";
import Event from "@/lib/models/Event";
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
  const event = await Event.findOne({ id }).lean();
  if (!event) return { title: 'Event Not Found' };

  const pageTitle = `${event.name} | Luxury Event Management`;
  const title = `${pageTitle} | KonkanArabia`;
  const description = event.description ? `${event.description.slice(0, 155)}...` : `Organize ${event.name} with premium venue styling, catering, and management by KonkanArabia.`;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: `/events/${event.id}`,
    },
    openGraph: {
      title,
      description,
      url: `https://konkanarabiahospitalitygroup.com/events/${event.id}`,
      siteName: 'KonkanArabia Hospitality & Holiday Group',
      images: event.image ? [{ url: event.image, alt: event.name }] : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: event.image ? [event.image] : undefined,
    },
  };
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) notFound();
  await dbConnect();
  const event = await Event.findOne({ id }).lean();
  const allEvents = await Event.find().select('id name').lean();
  if (!event) notFound();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Event Management', url: '/events' },
    { name: event.name, url: `/events/${event.id}` },
  ];

  return (
    <div className="bg-white min-h-screen pt-24">
      {/* Schema.org Service & Breadcrumb */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getItemDetailSchema({
            id: event.id,
            name: event.name,
            description: event.description,
            image: event.image,
            category: 'events',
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
        item={withSanitizedDetails(JSON.parse(JSON.stringify(event)))} 
        allItems={JSON.parse(JSON.stringify(allEvents))}
        category="events"
        categoryTitle="Event Management"
      />
    </div>
  );
}
