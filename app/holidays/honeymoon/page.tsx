import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Honeymoon Packages',
  description:
    'Romantic honeymoon escapes to Maldives, Bali, Goa, Kerala, Kashmir, and European capitals tailored by KonkanArabia.',
  alternates: { canonical: '/holidays/honeymoon' },
};

export default function HoneymoonHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="honeymoon"
      badge="Couples & Romance"
      title="Curated"
      highlight="Honeymoon Packages"
      description="Private beachfront stays, candlelit coastal dining, sunset cruises, and effortless transfers designed exclusively for newlyweds."
      travelTypeParam="honeymoon"
      filterMode="all"
      keywords={['Maldives', 'Bali', 'Mauritius', 'Kerala', 'Goa', 'Kashmir', 'Europe']}
      heroImage="/hero/hero-kerala.webp"
      highlights={[
        'Deluxe beachfront & boutique pool-side suites',
        'Private airport transfers without shared delays',
        'Special occasion room & romantic dining notes',
        'Personalized pacing for relaxation & discovery',
      ]}
    />
  );
}
