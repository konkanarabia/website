import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Award, Linkedin, Mail, MapPin } from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { getTeamMemberBySlug } from '@/app/actions/team';
import { getTeamPhotoObjectClass } from '@/lib/careers-defaults';
import { Button } from '@/components/ui/button';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await getTeamMemberBySlug(slug);
  if (!member) {
    return { title: 'Team Profile Not Found' };
  }
  return {
    title: `${member.name} — ${member.designation}`,
    description: member.bio.slice(0, 155),
    alternates: { canonical: `/team/${member.slug}` },
  };
}

export default async function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await getTeamMemberBySlug(slug);
  if (!member) notFound();

  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge={member.department}
        title={member.name}
        description={member.designation}
        breadcrumbs={[
          { label: 'Our Team', href: '/team' },
          { label: member.name, href: `/team/${member.slug}` },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl py-14 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 relative h-72 sm:h-80 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
            <Image
              src={member.photoUrl || '/logo/KonkanArabia-New-Logo.webp'}
              alt={member.name}
              fill
              className={getTeamPhotoObjectClass(member)}
            />
          </div>

          <div className="md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1">
                {member.department}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-amber-600" />
                {member.location}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                {member.name}
              </h2>
              <p className="text-base font-semibold text-amber-700 mt-1">
                {member.designation}
              </p>
            </div>

            {member.extendedBio && member.extendedBio.length > 0 ? (
              <div className="space-y-4">
                {member.extendedBio.map((paragraph, idx) => (
                  <p key={idx} className="text-slate-600 leading-relaxed text-base">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 leading-relaxed text-base">{member.bio}</p>
            )}

            {member.motto && (
              <blockquote className="rounded-2xl bg-gradient-to-r from-[#004e7c]/5 to-amber-50 border-l-4 border-amber-500 px-5 py-4 font-serif italic text-slate-800 text-sm sm:text-base">
                {member.motto}
              </blockquote>
            )}

            {member.qualifications && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 flex items-start gap-3">
                <Award className="h-5 w-5 text-[#0066a1] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">
                    Credentials &amp; Focus
                  </p>
                  <p className="text-sm text-slate-700 mt-0.5">{member.qualifications}</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {member.linkedinUrl && (
                <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="rounded-xl border-[#0066a1]/30 text-[#004e7c]">
                    <Linkedin className="h-4 w-4 mr-2" />
                    LinkedIn Profile
                  </Button>
                </a>
              )}
              {member.email && (
                <a href={`mailto:${member.email}`}>
                  <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white rounded-xl">
                    <Mail className="h-4 w-4 mr-2" />
                    Contact Desk
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>

        <div>
          <Link href="/team" className="inline-flex items-center text-sm font-bold text-[#0066a1] hover:underline">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Our Team
          </Link>
        </div>
      </div>
    </div>
  );
}
