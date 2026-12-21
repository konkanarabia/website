import type { Metadata } from 'next';
import Link from 'next/link';
import PageBanner from '@/components/site/PageBanner';
import TeamGrid from '@/components/site/TeamGrid';
import { getPublicTeamMembers } from '@/app/actions/team';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Our Team & Members',
  description:
    'Meet KonkanArabia’s multi-division team across holiday advisory, PedneCar fleet operations, hospitality management, and international partnerships.',
  alternates: { canonical: '/team' },
};

export default async function TeamPage() {
  const { members } = await getPublicTeamMembers();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="People Behind KonkanArabia"
        title="Our Management"
        highlight="Team"
        description="Meet our founder, board of directors, department heads, and international alliance partners connecting travelers between Konkan, Goa, Mumbai, Dubai, and Europe."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Our Team', href: '/team' },
        ]}
        actions={[
          { label: 'Certifications & Governance', href: '/certifications' },
          { label: 'Join Our Team', href: '/careers', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <TeamGrid members={members} showFilters={false} />

        <div className="bg-[#004e7c] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold"><TranslatedText text="Want to Build a Hospitality Career With Us?" /></h2>
            <p className="text-sm text-slate-200 mt-1">
              <TranslatedText text="Explore full-time career roles across India and UAE." />
            </p>
          </div>
          <Link href="/careers">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
              <TranslatedText text="View Open Roles" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
