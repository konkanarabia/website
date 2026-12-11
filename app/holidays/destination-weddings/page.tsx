import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Destination Wedding Packages',
  description:
    'Coastal Konkan, Goa luxury resorts, Udaipur & royal venues curated with full guest hospitality and fleet logistics for destination weddings.',
  alternates: { canonical: '/holidays/destination-weddings' },
};

export default function DestinationWeddingsHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="destination-weddings"
      badge="Weddings & Milestone Celebrations"
      title="Destination"
      highlight="Wedding Packages"
      description="Seamless coastal beach weddings in Goa & Malvan or royal heritage venues, uniting full resort buyouts, airport fleet shuttles, and authentic regional feasts."
      travelTypeParam="destination-wedding"
      filterMode="all"
      keywords={['Goa', 'Rajasthan', 'Konkan', 'Kerala', 'Dubai']}
      heroImage="/hospitality/la-casa-royale/terrace-celebration-setup.webp"
      highlights={[
        'Full resort room blocks & lawn celebration setups',
        'Dedicated PedneCar airport guest arrival shuttles',
        'Coastal culinary & Malvani / gala banquet menus',
        'End-to-end event coordination support',
      ]}
    />
  );
}
