import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import TeamGrid from '@/components/site/TeamGrid';
import { getPublicTeamMembers } from '@/app/actions/team';
import { Button } from '@/components/ui/button';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Our Team & Members',
  description:
    'Meet KonkanArabia’s multi-division team across holiday advisory, PedneCar fleet operations, hospitality management, and international partnerships.',
  alternates: { canonical: '/team' },
};

export default async function TeamPage() {
  const { members } = await getPublicTeamMembers();
  const hasPlaceholders = members.some((m) => m.isPlaceholder);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="People Behind KonkanArabia"
        title="Our Team &"
        highlight="Division Specialists"
        description="Explore department heads, regional coordinators, and international partners connecting travelers between Konkan, Goa, Mumbai, Dubai, and Europe."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Our Team', href: '/team' },
        ]}
        actions={[
          { label: 'View Staff Directory', href: '/directory' },
          { label: 'Join Our Team', href: '/careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        {hasPlaceholders && (
          <PlaceholderNotice
            title="Verified Team & Editable Seats Notice"
            message="Founder Sudesh Pednekar, MCA-registered Directors (Meerabai Mahadev Ankolekar, Rutvi Raghob Ankolekar), European alliance partner (Eva Pérez), and Digital Platform Lead (Manthan Ankolekar) appear alongside Editable Placeholder operational seats until portraits and additional staff profiles are published via Admin → Team."
          />
        )}

        <TeamGrid members={members} showFilters={true} />

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">Want to Build a Hospitality Career With Us?</h2>
            <p className="text-sm text-slate-200 mt-1">
              Explore full-time roles and student internships across India and UAE.
            </p>
          </div>
          <Link href="/careers">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              View Open Roles
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
