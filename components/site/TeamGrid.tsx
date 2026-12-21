'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Linkedin, Mail, MapPin, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { getTeamPhotoObjectClass, type PublicTeamProfile } from '@/lib/careers-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface TeamGridProps {
  members: PublicTeamProfile[];
  showFilters?: boolean;
}

export default function TeamGrid({ members, showFilters = true }: TeamGridProps) {
  const tr = useTranslate();
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const departments = useMemo(() => {
    const depts = Array.from(new Set(members.map((m) => m.department))).sort();
    return ['All', ...depts];
  }, [members]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      const deptMatch = selectedDept === 'All' || m.department === selectedDept;
      const textMatch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q);
      return deptMatch && textMatch;
    });
  }, [members, selectedDept, searchQuery]);

  return (
    <div className="space-y-8">
      {showFilters && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 sm:p-6 space-y-4">
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('Search by role, department, or location...')}
              aria-label={tr('Filter team members')}
              className="pl-10 h-11 rounded-xl border-slate-200"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  selectedDept === dept
                    ? 'bg-[#004e7c] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <TranslatedText text={dept} />
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center text-slate-500">
          <TranslatedText text="No team profiles match your current filter." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((member) => (
            <article
              key={member.slug}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift overflow-hidden flex flex-col justify-between transition-all"
            >
              <div>
                <div className="relative h-72 w-full bg-slate-100 overflow-hidden">
                  <Image
                    src={member.photoUrl || '/logo/KonkanArabia-New-Logo.webp'}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className={getTeamPhotoObjectClass(member)}
                  />
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] font-bold px-2.5 py-0.5">
                      <TranslatedText text={member.department} />
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                      <MapPin className="h-3 w-3 text-amber-600" />
                      <TranslatedText text={member.location} />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-slate-900">
                      {member.name}
                    </h3>
                    <p className="text-sm font-semibold text-amber-700 mt-0.5">
                      <TranslatedText text={member.designation} />
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    <TranslatedText text={member.bio} />
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link href={`/team/${member.slug}`}>
                  <Button variant="outline" size="sm" className="rounded-xl border-[#0066a1]/30 text-[#004e7c] font-semibold">
                    <TranslatedText text="View Profile" />
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  {member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on LinkedIn`}
                      className="h-9 w-9 rounded-xl bg-sky-50 text-[#0066a1] hover:bg-[#0066a1] hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      aria-label={`Email ${member.name}`}
                      className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
