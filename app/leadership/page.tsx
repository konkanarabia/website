import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import TeamGrid from '@/components/site/TeamGrid';
import { getPublicTeamMembers } from '@/app/actions/team';
import { Button } from '@/components/ui/button';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Leadership & Management',
  description:
    'Meet the leadership guiding KonkanArabia Hospitality Group across coastal resorts, international tours, PedneCar Goa fleet, and European joint ventures.',
  alternates: { canonical: '/leadership' },
};

export default async function LeadershipPage() {
  const { members } = await getPublicTeamMembers();
  const leadershipProfiles = members.filter((m) =>
    ['founder', 'board', 'leadership', 'department-head'].includes(m.category),
  );
  const hasPlaceholders = leadershipProfiles.some((m) => m.isPlaceholder);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Governance & Strategy"
        title="Executive"
        highlight="Leadership"
        description="Department heads, international strategic partners, and division leads guiding KonkanArabia’s India, UAE, and European hospitality operations."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Leadership', href: '/leadership' },
        ]}
        actions={[
          { label: 'Board of Directors', href: '/board' },
          { label: 'Full Team Directory', href: '/team', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        {hasPlaceholders && (
          <PlaceholderNotice
            title="Verified Leadership & Open Division Seats"
            message="Founder Sudesh Pednekar, MCA-registered Directors (Meerabai Mahadev Ankolekar, Rutvi Raghob Ankolekar), European alliance partner (Eva Pérez), and Digital Platform Lead (Manthan Ankolekar) are published with verified details. Remaining unfilled operational seats stay marked as Editable Placeholders until updated via Admin → Team."
          />
        )}

        <TeamGrid members={leadershipProfiles} showFilters={false} />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Interested in Joining KonkanArabia’s Growing Divisions?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Browse active openings across travel consulting, hospitality, fleet logistics, and internships.
            </p>
          </div>
          <Link href="/careers">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-6">
              Explore Careers
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
