import type { Metadata } from 'next';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import TeamGrid from '@/components/site/TeamGrid';
import { getPublicTeamMembers } from '@/app/actions/team';
import { COMPANY_INFO, STATUTORY_REGISTRATIONS } from '@/lib/corporate-data';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Board of Directors',
  description:
    'Corporate board structure and statutory governance overview of KonkanArabia Hospitality & Holiday Management Private Limited.',
  alternates: { canonical: '/board' },
};

export default async function BoardPage() {
  const { members } = await getPublicTeamMembers();
  const boardProfiles = members.filter((m) =>
    ['founder', 'board'].includes(m.category),
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Corporate Governance"
        title="Board of"
        highlight="Directors"
        description={`Oversight and statutory governance for ${COMPANY_INFO.legalName} (CIN: U55101PN2023PTC225460).`}
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Board of Directors', href: '/board' },
        ]}
        actions={[
          { label: 'Leadership Team', href: '/leadership' },
          { label: 'Official Licenses', href: '/certifications', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-10">
        <PlaceholderNotice
          title="Verified MCA Statutory Board Records (DIN & Photo Updates Editable)"
          message={`Board directors shown below match public Ministry of Corporate Affairs (MCA) incorporation records for CIN U55101PN2023PTC225460 (incorporated November 6, 2023). Additional director biographies, headshots, DIN details, and Form DIR-12 updates can be managed anytime via Admin → Team. ${COMPANY_INFO.legalNameVerificationNote}`}
        />

        <TeamGrid members={boardProfiles} showFilters={false} />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl font-serif font-bold text-slate-900">
            Statutory Governance Anchor Records
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {STATUTORY_REGISTRATIONS.slice(0, 6).map((reg) => (
              <div key={reg.label} className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-1">
                <p className="text-xs font-bold text-slate-500 uppercase">{reg.label}</p>
                <p className="font-mono font-bold text-[#004e7c] text-sm">{reg.value}</p>
                <p className="text-xs text-slate-600">{reg.authority}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
