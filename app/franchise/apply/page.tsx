import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import FranchiseApplyForm from '@/components/site/FranchiseApplyForm';

export const metadata: Metadata = {
  title: 'Apply for Franchise',
  description:
    'Submit your online franchise application for Mumbai to Malabar Food Express, Suvarna’s Konkan Swad, resort hospitality, or regional mobility partnerships.',
  alternates: { canonical: '/franchise/apply' },
};

export default function FranchiseApplyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Partner Application"
        title="Franchise"
        highlight="Online Application"
        description="Submit your location, brand format interest, and operator background to receive a tracking reference and schedule an exploratory screening."
        breadcrumbs={[
          { label: 'Franchise', href: '/franchise' },
          { label: 'Apply Online', href: '/franchise/apply' },
        ]}
        imageSrc="/services/franchise/the-mumbai-to-malabar-food-express-train.webp"
        actions={[
          { label: 'Track Existing Application', href: '/franchise/track', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-14">
        <FranchiseApplyForm />
      </div>
    </div>
  );
}
