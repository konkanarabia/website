import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import PlaceholderNotice from '@/components/site/PlaceholderNotice';
import { getPublicTeamMembers } from '@/app/actions/team';
import { OFFICE_LOCATIONS } from '@/lib/corporate-data';
import { Button } from '@/components/ui/button';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Staff & Department Directory',
  description:
    'Public organizational department directory for KonkanArabia Hospitality Group with office routing and leadership desks.',
  alternates: { canonical: '/directory' },
};

export default async function DirectoryPage() {
  const { members } = await getPublicTeamMembers();
  const publicEntries = members.filter((m) => m.showInPublicDirectory);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Organizational Structure"
        title="Department &"
        highlight="Staff Directory"
        description="Public directory of division coordinators, leadership desks, and regional hospitality hubs."
        breadcrumbs={[
          { label: 'About Us', href: '/about' },
          { label: 'Employee Directory', href: '/directory' },
        ]}
        actions={[
          { label: 'Regional Contact Directory', href: '/contact-directory' },
          { label: 'Our Team Profiles', href: '/team', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-12">
        <PlaceholderNotice
          title="Privacy & Directory Access Notice"
          message="For data privacy compliance, only public corporate contacts and verified or placeholder division seats appear in this public listing. Full internal staff rosters are strictly gated inside the authenticated Employee Portal (/employee) and Admin Console."
        />

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-[#0066a1]" />
              <h2 className="text-xl font-serif font-bold text-slate-900">
                Public Division Directory ({publicEntries.length})
              </h2>
            </div>
            <Link href="/team">
              <Button variant="outline" size="sm" className="rounded-xl">
                Card View
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Role / Name</th>
                  <th className="py-3.5 px-6">Designation</th>
                  <th className="py-3.5 px-6">Department</th>
                  <th className="py-3.5 px-6">Office Location</th>
                  <th className="py-3.5 px-6">Desk Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {publicEntries.map((entry) => (
                  <tr key={entry.slug} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-bold text-slate-900">
                      <Link href={`/team/${entry.slug}`} className="hover:text-[#0066a1] hover:underline">
                        {entry.name}
                      </Link>
                    </td>
                    <td className="py-4 px-6 text-slate-600">{entry.designation}</td>
                    <td className="py-4 px-6">
                      <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-2.5 py-0.5 text-xs font-semibold">
                        {entry.department}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        {entry.location}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {entry.email ? (
                        <a
                          href={`mailto:${entry.email}`}
                          className="inline-flex items-center gap-1 text-[#0066a1] hover:underline font-medium"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Email Desk</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">Via HQ</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-[#004e7c] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif font-bold text-lg text-slate-900">
                Corporate Hub Dispatch Reference
              </h3>
              <p className="text-sm text-slate-600">
                {OFFICE_LOCATIONS[0].title} — {OFFICE_LOCATIONS[0].address}
              </p>
            </div>
          </div>
          <Link href="/contact-directory">
            <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white rounded-xl font-semibold">
              All Regional Offices
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
