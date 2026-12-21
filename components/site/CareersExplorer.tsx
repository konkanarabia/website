'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, Search, ArrowRight, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { PublicJobView } from '@/lib/careers-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface CareersExplorerProps {
  jobs: PublicJobView[];
  hasLiveDatabaseJobs: boolean;
}

export default function CareersExplorer({
  jobs,
  hasLiveDatabaseJobs,
}: CareersExplorerProps) {
  const tr = useTranslate();
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.department))).sort()],
    [jobs],
  );
  const locations = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.location))).sort()],
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const deptMatch = departmentFilter === 'All' || job.department === departmentFilter;
      const locMatch = locationFilter === 'All' || job.location === locationFilter;
      const queryMatch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q);
      return deptMatch && locMatch && queryMatch;
    });
  }, [jobs, departmentFilter, locationFilter, searchQuery]);

  return (
    <div className="space-y-8">
      {jobs.length > 3 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('Search job title, skills, or keywords...')}
              aria-label={tr('Search open positions')}
              className="pl-10 h-11 rounded-xl border-slate-200"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label={tr('Filter by department')}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0066a1]"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {tr('Department')}: {tr(dept)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={tr('Filter by location')}
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0066a1]"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {tr('Location')}: {tr(loc)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3">
          <Briefcase className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900"><TranslatedText text="No Matching Positions Found" /></h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            <TranslatedText text="Try resetting the department or location filters, or submit a general application directly below." />
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filteredJobs.map((job) => (
            <article
              key={job.slug}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all"
            >
              <div className="space-y-3 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    <TranslatedText text={job.department} />
                  </span>
                  <span className="rounded-full bg-amber-500/15 text-amber-800 px-3 py-1 text-xs font-bold">
                    <TranslatedText text={job.employmentType} />
                  </span>
                  <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-[11px] font-bold">
                    <TranslatedText text={hasLiveDatabaseJobs && !job.isTemplate ? 'Accepting Applications' : 'Open for Application'} />
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  <TranslatedText text={job.title} />
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-2">
                  <TranslatedText text={job.description} />
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-amber-600" />
                    <TranslatedText text={job.location} />
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#0066a1]" />
                    <TranslatedText text={job.experienceLevel} />
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
                <Link href={`/careers/${job.slug}`}>
                  <Button variant="outline" className="rounded-xl border-slate-300 font-semibold">
                    <TranslatedText text="Job Details" />
                  </Button>
                </Link>
                <Link href={`/careers/${job.slug}/apply`}>
                  <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl">
                    <TranslatedText text="Apply Now" />
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
