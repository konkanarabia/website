import type { Metadata } from 'next';
import HolidayCategoryView from '@/components/site/HolidayCategoryView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Group Tours & Departures',
  description:
    'Managed group holidays for clubs, associations, alumni batches, and guided domestic & international departures.',
  alternates: { canonical: '/holidays/group' },
};

export default function GroupHolidaysPage() {
  return (
    <HolidayCategoryView
      slug="group"
      badge="Shared Departures & Clubs"
      title="Guided"
      highlight="Group Tours"
      description="Seamless group coordination for community associations, alumni trips, senior travelers, and friends—complete with coach logistics and room blocks."
      travelTypeParam="group-tour"
      filterMode="all"
      heroImage="/hero/hero-vietnam.webp"
      highlights={[
        'Allocated 17-seater Tempo Travelers & group coaches',
        'Dedicated group tour coordinator & room blocking',
        'Transparent group quotation slabs',
        'Curated sightseeing suited for mixed age groups',
      ]}
    />
  );
}
