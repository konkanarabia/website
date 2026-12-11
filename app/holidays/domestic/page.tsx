import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Domestic India Tours',
  description:
    'Discover Konkan, Goa, Kerala, Kashmir, Rajasthan, Uttarakhand, and pan-India luxury holiday packages with KonkanArabia.',
  alternates: { canonical: '/holidays/domestic' },
};

export default function DomesticHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="domestic"
      badge="Explore Incredible India"
      title="Domestic India"
      highlight="Holiday Packages"
      description="Handpicked regional & pan-India tours featuring coastal Konkan, Goa retreats, Kerala backwaters, Himalayan escapes, and royal Rajasthan circuits."
      travelTypeParam="domestic-tour"
      filterMode="domestic"
      heroImage="/hero/hero-konkan-resort.webp"
      highlights={[
        'Verified hotels & KonkanArabia coastal resorts',
        'Dedicated PedneCar transfers across Goa & Konkan',
        'Customizable multi-city flight & train pacing',
        '24/7 Navi Mumbai & Goa coordination helpline',
      ]}
    />
  );
}
