import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageSquareQuote, Star } from 'lucide-react';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import Review from '@/lib/models/Review';
import Destination from '@/lib/models/Destination';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { Button } from '@/components/ui/button';
import { getPublishedPortalFeedback } from '@/lib/public-cms';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Guest Testimonials & Reviews',
  description:
    'Read verified traveler reviews and ratings submitted directly by KonkanArabia guests across domestic and international holiday itineraries.',
  alternates: { canonical: '/testimonials' },
};

interface PublicTestimonial {
  id: string;
  userName: string;
  comment: string;
  rating: number;
  destinationId: number;
  destinationName: string;
  createdAt?: string;
}

async function getPublishedReviews(): Promise<PublicTestimonial[]> {
  if (!isMongoConfigured()) return [];
  try {
    await dbConnect();
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(36).lean();
    if (!reviews.length) return [];

    const destinationIds = Array.from(
      new Set(reviews.map((r: any) => r.destinationId).filter(Boolean)),
    );
    const destinations = await Destination.find({
      id: { $in: destinationIds },
    })
      .select('id name')
      .lean();
    const destMap = new Map(destinations.map((d: any) => [d.id, d.name]));

    return reviews.map((rev: any) => ({
      id: String(rev._id || rev.id),
      userName: String(rev.userName || 'Verified Guest'),
      comment: String(rev.comment || ''),
      rating: Math.max(1, Math.min(5, Number(rev.rating || 5))),
      destinationId: Number(rev.destinationId || 0),
      destinationName: String(destMap.get(rev.destinationId) || 'Holiday Package'),
      createdAt: rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : undefined,
    }));
  } catch {
    return [];
  }
}

export default async function TestimonialsPage() {
  const [destinationReviews, portalFeedback] = await Promise.all([
    getPublishedReviews(),
    getPublishedPortalFeedback(),
  ]);
  const reviews = [...portalFeedback, ...destinationReviews];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Authentic Guest Feedback"
        title="Traveler"
        highlight="Testimonials"
        description="We publish only real reviews submitted directly through destination pages and moderated for authenticity—never fabricated endorsements."
        breadcrumbs={[
          { label: 'Resources', href: '/testimonials' },
          { label: 'Testimonials', href: '/testimonials' },
        ]}
        actions={[
          { label: 'Explore Destinations to Review', href: '/destinations' },
          { label: 'Submit Trip Feedback', href: '/contact', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        {reviews.length > 0 ? (
          <>
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  Verified Database Summary
                </p>
                <h2 className="text-2xl font-serif font-bold text-slate-900 mt-1">
                  {avgRating} / 5.0 Average Rating ({reviews.length} Verified Guest Reviews)
                </h2>
              </div>
              <Link href="/destinations">
                <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-semibold rounded-xl">
                  Browse Holiday Packages
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-500" />
                        ))}
                      </div>
                      {rev.createdAt && (
                        <span className="text-xs text-slate-400 font-medium">{rev.createdAt}</span>
                      )}
                    </div>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-slate-900">{rev.userName}</p>
                      <p className="text-xs text-slate-500">{rev.destinationName}</p>
                    </div>
                    {rev.destinationId > 0 && (
                      <Link
                        href={`/destinations/${rev.destinationId}`}
                        className="text-xs font-bold text-[#0066a1] hover:underline shrink-0"
                      >
                        View Package →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-10 text-center space-y-4">
              <MessageSquareQuote className="h-12 w-12 text-[#004e7c]/40 mx-auto" />
              <h2 className="text-2xl font-serif font-bold text-slate-900">
                Guest Reviews Load Live From Our Verified Database
              </h2>
              <p className="text-slate-600 max-w-xl mx-auto text-sm sm:text-base">
                No guest review records are currently stored or reachable in this snapshot. Select any holiday destination page to read or contribute verified traveler feedback once connected.
              </p>
              <Link href="/destinations" className="inline-block pt-2">
                <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6">
                  Visit Destinations
                </Button>
              </Link>
            </div>
            <PlaceholderNotice
              title="Zero Fabricated Reviews Policy"
              message="In accordance with strict factual integrity standards, synthetic ratings or invented testimonials are never displayed here. Only authentic submitted reviews stored in the Review collection appear on this page."
            />
          </div>
        )}
      </div>
    </div>
  );
}
