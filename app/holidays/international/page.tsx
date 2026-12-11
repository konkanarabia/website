import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'International Holiday Tours',
  description:
    'Curated international tour packages across Dubai UAE, Europe, Vietnam, Thailand, Bali, Maldives, Japan, and Central Asia.',
  alternates: { canonical: '/holidays/international' },
};

export default function InternationalHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="international"
      badge="Global Outbound Division"
      title="International"
      highlight="Tour Collections"
      description="Seamless cross-border holidays supported by our Dubai Tourism LLC operations desk, European alliance hubs, and dedicated visa assistance."
      travelTypeParam="international-tour"
      filterMode="international"
      heroImage="/hero/hero-europe.webp"
      highlights={[
        'Direct UAE office support via Dubai Tourism LLC',
        'European corridor via Travel Studio by Eva Pérez',
        'End-to-end tourist visa document verification',
        'Multi-currency pricing visibility & flexible hotels',
      ]}
    />
  );
}
