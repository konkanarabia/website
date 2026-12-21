'use client';

import { useState } from 'react';
import {
  Briefcase,
  Download,
  FileText,
  Loader2,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  upsertJobPosting,
  deleteJobPosting,
  importDefaultJobsAdmin,
  updateJobApplicationStatus,
  deleteJobApplication,
} from '@/app/actions/careers';
import { SAMPLE_CAREER_TEMPLATES } from '@/lib/careers-defaults';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface JobRecord {
  _id?: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Internship' | 'Contract';
  experienceLevel: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryRange?: string;
  isInternship: boolean;
  status: 'open' | 'paused' | 'closed' | 'draft';
  isVerifiedLive: boolean;
}

interface ApplicationRecord {
  _id: string;
  applicationRef: string;
  jobSlug: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  location: string;
  coverLetter: string;
  experienceSummary?: string;
  resumeFileName: string;
  resumeSizeBytes: number;
  status: string;
  adminNotes?: string;
  createdAt: string;
}

export default function AdminCareersClient({
  initialJobs,
  initialApplications,
}: {
  initialJobs: JobRecord[];
  initialApplications: ApplicationRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications'>('jobs');
  const [jobs, setJobs] = useState<JobRecord[]>(initialJobs);
  const [applications, setApplications] = useState<ApplicationRecord[]>(initialApplications);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const dbSlugs = new Set(jobs.map((j) => j.slug));
  const defaultOnlyJobs: JobRecord[] = SAMPLE_CAREER_TEMPLATES.filter((t) => !dbSlugs.has(t.slug)).map(
    (t) => ({
      slug: t.slug,
      title: t.title,
      department: t.department,
      location: t.location,
      employmentType: t.employmentType,
      experienceLevel: t.experienceLevel,
      description: t.description,
      requirements: t.requirements,
      responsibilities: t.responsibilities,
      salaryRange: t.salaryRange || '',
      isInternship: t.isInternship,
      status: t.status,
      isVerifiedLive: t.isVerifiedLive,
    }),
  );
  const allJobs: Array<JobRecord & { isDefaultOnly?: boolean }> = [
    ...jobs,
    ...defaultOnlyJobs.map((d) => ({ ...d, isDefaultOnly: true })),
  ];

  const handleImportDefaults = async () => {
    setImporting(true);
    try {
      const res = await importDefaultJobsAdmin();
      if (res.success) {
        setJobs((prev) => {
          const existing = new Set(prev.map((j) => j.slug));
          return [...prev, ...defaultOnlyJobs.filter((d) => !existing.has(d.slug))];
        });
        toast({
          title: tr('Default vacancies imported'),
          description: `${res.imported} role(s) saved to MongoDB.`,
        });
      }
    } finally {
      setImporting(false);
    }
  };

  const [formState, setFormState] = useState({
    slug: '',
    title: '',
    department: 'Holidays & Tours',
    location: 'Vashi, Navi Mumbai',
    employmentType: 'Full-Time' as JobRecord['employmentType'],
    experienceLevel: '1–3 Years Experience',
    description: '',
    requirementsText: '',
    responsibilitiesText: '',
    salaryRange: '',
    isInternship: false,
    status: 'open' as JobRecord['status'],
    isVerifiedLive: true,
  });

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        slug: formState.slug.trim().toLowerCase(),
        title: formState.title.trim(),
        department: formState.department.trim(),
        location: formState.location.trim(),
        employmentType: formState.employmentType,
        experienceLevel: formState.experienceLevel.trim(),
        description: formState.description.trim(),
        requirements: formState.requirementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        responsibilities: formState.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        salaryRange: formState.salaryRange.trim(),
        isInternship: formState.isInternship || formState.employmentType === 'Internship',
        status: formState.status,
        isVerifiedLive: formState.isVerifiedLive,
      };

      const res = await upsertJobPosting(payload);
      if (!res.success) {
        throw new Error(res.error || 'Could not save job posting');
      }

      setJobs((prev) => {
        const without = prev.filter((j) => j.slug !== payload.slug);
        return [payload, ...without];
      });
      toast({ title: tr('Vacancy saved'), description: `${tr('Published')} ${payload.title}` });
      setFormState((prev) => ({
        ...prev,
        slug: '',
        title: '',
        description: '',
        requirementsText: '',
        responsibilitiesText: '',
        salaryRange: '',
      }));
    } catch (err: any) {
      toast({
        title: tr('Save Failed'),
        description: err?.message || tr('Error saving job posting'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditJob = (job: JobRecord) => {
    setFormState({
      slug: job.slug,
      title: job.title,
      department: job.department,
      location: job.location,
      employmentType: job.employmentType,
      experienceLevel: job.experienceLevel,
      description: job.description,
      requirementsText: (job.requirements || []).join('\n'),
      responsibilitiesText: (job.responsibilities || []).join('\n'),
      salaryRange: job.salaryRange || '',
      isInternship: job.isInternship,
      status: job.status,
      isVerifiedLive: job.isVerifiedLive,
    });
    setActiveTab('jobs');
  };

  const handleDeleteJob = async (slug: string) => {
    const res = await deleteJobPosting(slug);
    if (res.success) {
      setJobs((prev) => prev.filter((j) => j.slug !== slug));
      toast({ title: tr('Vacancy removed'), description: slug });
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res = await updateJobApplicationStatus(id, status);
    if (res.success) {
      setApplications((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status } : a)),
      );
      toast({ title: tr('Application updated'), description: `${tr('Marked as')} ${tr(status)}` });
    }
  };

  const handleDeleteApp = async (id: string) => {
    const res = await deleteJobApplication(id);
    if (res.success) {
      setApplications((prev) => prev.filter((a) => a._id !== id));
      toast({ title: tr('Application deleted') });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900"><TranslatedText text="Careers & Recruitment" /></h1>
          <p className="text-sm text-gray-500">
            <TranslatedText text="Manage verified live vacancies, internships, and applicant resume submissions." />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {defaultOnlyJobs.length > 0 && (
            <Button type="button" variant="outline" disabled={importing} onClick={handleImportDefaults}>
              {importing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              <TranslatedText text="Import Defaults into DB" /> ({defaultOnlyJobs.length})
            </Button>
          )}
          <Button
            type="button"
            variant={activeTab === 'jobs' ? 'default' : 'outline'}
            onClick={() => setActiveTab('jobs')}
          >
            <Briefcase className="h-4 w-4 mr-2" />
            <TranslatedText text="Vacancies" /> ({allJobs.length})
          </Button>
          <Button
            type="button"
            variant={activeTab === 'applications' ? 'default' : 'outline'}
            onClick={() => setActiveTab('applications')}
          >
            <FileText className="h-4 w-4 mr-2" />
            <TranslatedText text="Applications" /> ({applications.length})
          </Button>
        </div>
      </div>

      {activeTab === 'jobs' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveJob}
            className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-600" />
              <TranslatedText text="Create or Update Vacancy" />
            </h2>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="URL Slug *" /></label>
              <Input
                value={formState.slug}
                onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
                placeholder="travel-consultant-vashi"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Job Title *" /></label>
              <Input
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                placeholder={tr('Senior Holiday Consultant')}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Department" /></label>
                <Input
                  value={formState.department}
                  onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Location" /></label>
                <Input
                  value={formState.location}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Employment Type" /></label>
                <select
                  value={formState.employmentType}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      employmentType: e.target.value as JobRecord['employmentType'],
                    })
                  }
                  className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
                >
                  <option value="Full-Time">{tr('Full-Time')}</option>
                  <option value="Part-Time">{tr('Part-Time')}</option>
                  <option value="Internship">{tr('Internship')}</option>
                  <option value="Contract">{tr('Contract')}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Status" /></label>
                <select
                  value={formState.status}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      status: e.target.value as JobRecord['status'],
                    })
                  }
                  className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white"
                >
                  <option value="open">{tr('Open')}</option>
                  <option value="paused">{tr('Paused')}</option>
                  <option value="closed">{tr('Closed')}</option>
                  <option value="draft">{tr('Draft')}</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Experience Level" /></label>
              <Input
                value={formState.experienceLevel}
                onChange={(e) => setFormState({ ...formState, experienceLevel: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Compensation Range (Optional)" /></label>
              <Input
                value={formState.salaryRange}
                onChange={(e) => setFormState({ ...formState, salaryRange: e.target.value })}
                placeholder={tr('Commensurate with experience')}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Description *" /></label>
              <Textarea
                rows={4}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Responsibilities (one per line)" /></label>
              <Textarea
                rows={3}
                value={formState.responsibilitiesText}
                onChange={(e) =>
                  setFormState({ ...formState, responsibilitiesText: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500"><TranslatedText text="Requirements (one per line)" /></label>
              <Textarea
                rows={3}
                value={formState.requirementsText}
                onChange={(e) => setFormState({ ...formState, requirementsText: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formState.isVerifiedLive}
                onChange={(e) => setFormState({ ...formState, isVerifiedLive: e.target.checked })}
              />
              <span><TranslatedText text="Emit Schema.org JobPosting structured data (verified live hiring)" /></span>
            </label>
            <Button type="submit" disabled={saving} className="w-full">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  <TranslatedText text="Saving..." />
                </>
              ) : (
                <TranslatedText text="Save Vacancy" />
              )}
            </Button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {allJobs.map((job) => (
              <div
                key={job.slug}
                className="bg-white rounded-2xl border border-gray-200 p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      <TranslatedText text={job.status} />
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        job.isDefaultOnly
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <TranslatedText text={job.isDefaultOnly ? 'Default Template' : 'Saved in DB'} />
                    </span>
                    <span className="text-xs text-gray-500">{job.department} • {job.location}</span>
                    {job.isVerifiedLive && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                        <CheckCircle2 className="h-3 w-3" /> <TranslatedText text="SEO Live" />
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-900">{job.title}</h3>
                  <p className="text-xs text-gray-500 font-mono">/careers/{job.slug}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => handleEditJob(job)}>
                    <TranslatedText text="Edit" />
                  </Button>
                  {!job.isDefaultOnly && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteJob(job.slug)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500 text-sm">
              <TranslatedText text="No candidate applications submitted yet." />
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app._id}
                className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-700">{app.applicationRef}</span>
                      <span className="text-gray-400">•</span>
                      <span className="font-semibold text-gray-700">{app.jobTitle}</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mt-0.5">{app.applicantName}</h3>
                    <p className="text-sm text-gray-600">
                      {app.email} • {app.phone} • {app.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`${tr('Status for')} ${app.applicantName}`}
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="h-9 rounded-lg border border-gray-300 px-2.5 text-xs font-semibold bg-white"
                    >
                      <option value="submitted">{tr('Submitted')}</option>
                      <option value="shortlisted">{tr('Shortlisted')}</option>
                      <option value="interview">{tr('Interview')}</option>
                      <option value="offered">{tr('Offered')}</option>
                      <option value="rejected">{tr('Rejected')}</option>
                      <option value="withdrawn">{tr('Withdrawn')}</option>
                    </select>
                    <a
                      href={`/api/admin/applications/${app._id}/resume`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" variant="outline">
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        <TranslatedText text="Resume" /> ({Math.round((app.resumeSizeBytes || 0) / 1024)} KB)
                      </Button>
                    </a>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteApp(app._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 border border-gray-100">
                  {app.coverLetter}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
