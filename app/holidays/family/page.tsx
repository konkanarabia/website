import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Family Holiday Packages',
  description:
    'Spacious multi-generational family vacation itineraries across Dubai, Goa, Konkan, Rajasthan, and Southeast Asia.',
  alternates: { canonical: '/holidays/family' },
};

export default function FamilyHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="family"
      badge="Multi-Generational Travel"
      title="Comfortable"
      highlight="Family Packages"
      description="Thoughtfully paced itineraries with interconnected rooms, 7-seater Toyota Rumion MUV transfers, and kid- & senior-friendly sightseeing."
      travelTypeParam="family-package"
      filterMode="all"
      heroImage="/hero/hero-rajasthan.webp"
      highlights={[
        '7-seater PedneCar MUVs & spacious resort cottages',
        'Relaxed schedules suitable for seniors & kids',
        'Authentic coastal & theme-park excursions',
        'Verified hotel hygiene & flexible meal plans',
      ]}
    />
  );
}
