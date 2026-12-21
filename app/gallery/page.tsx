import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import GalleryExplorer from '@/components/site/GalleryExplorer';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';
import { getPublishedGalleryPhotos } from '@/lib/public-cms';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Company Gallery',
  description:
    'Visual showcase of KonkanArabia resorts, curated domestic & international destinations, PedneCar Goa fleet, coastal gastronomy brands, and global alliances.',
  alternates: { canonical: '/gallery' },
};

export default async function GalleryPage() {
  const cmsPhotos = await getPublishedGalleryPhotos();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Visual Showcase"
        title="KonkanArabia"
        highlight="Company Gallery"
        description="Explore verified photography from our hospitality resorts, coastal and global tour portfolios, licensed PedneCar fleet, culinary concepts, and international alliances."
        breadcrumbs={[
          { label: 'Resources', href: '/gallery' },
          { label: 'Company Gallery', href: '/gallery' },
        ]}
        actions={[
          { label: 'Explore Stays & Resorts', href: '/hospitality' },
          { label: 'View Holiday Packages', href: '/destinations', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-14">
        <GalleryExplorer extraPhotos={cmsPhotos} />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
              <TranslatedText text="Looking for Verified Brand & Corporate Credentials?" />
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              <TranslatedText text="Download our official Company Profile PDF, brand wordmark, and statutory licenses." />
            </p>
          </div>
          <Link href="/certifications">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6">
              <TranslatedText text="Certifications & Profile" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
