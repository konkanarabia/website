'use client';

import { useState } from 'react';
import { CheckCircle2, FileUp, Loader2, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { jobApplicationSchema, formatZodErrors } from '@/lib/validations';
import { MAX_RESUME_BYTES } from '@/lib/upload-validation';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface JobApplicationFormProps {
  jobSlug: string;
  jobTitle: string;
  isInternship?: boolean;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

export default function JobApplicationForm({
  jobSlug,
  jobTitle,
  isInternship = false,
}: JobApplicationFormProps) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [formLoadedAt] = useState(() => Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedFileName, setSubmittedFileName] = useState<string>('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    applicantName: '',
    email: '',
    phone: '',
    location: '',
    linkedinUrl: '',
    portfolioUrl: '',
    experienceSummary: '',
    coverLetter: '',
    website_hp: '',
    business_url: '',
  });

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setResumeFile(null);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt) {
      setErrors((prev) => ({
        ...prev,
        resume: tr('Only .pdf, .doc, or .docx resume files are permitted.'),
      }));
      setResumeFile(null);
      return;
    }

    if (file.size === 0 || file.size > MAX_RESUME_BYTES) {
      setErrors((prev) => ({
        ...prev,
        resume: tr('Resume file must be non-empty and under 2 MB.'),
      }));
      setResumeFile(null);
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.resume;
      return next;
    });
    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = jobApplicationSchema.safeParse({
      ...formData,
      jobSlug,
      jobTitle,
      isInternshipApplication: isInternship,
      _form_loaded_at: formLoadedAt,
    });

    const nextErrors: Record<string, string> = parsed.success
      ? {}
      : formatZodErrors(parsed.error);

    if (!resumeFile) {
      nextErrors.resume = tr('Please upload your resume (.pdf, .doc, or .docx up to 2 MB).');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast({
        title: tr('Please check required application fields'),
        description: Object.values(nextErrors)[0],
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('jobSlug', jobSlug);
      payload.append('jobTitle', jobTitle);
      payload.append('applicantName', formData.applicantName);
      payload.append('email', formData.email);
      payload.append('phone', formData.phone);
      payload.append('location', formData.location);
      payload.append('linkedinUrl', formData.linkedinUrl);
      payload.append('portfolioUrl', formData.portfolioUrl);
      payload.append('experienceSummary', formData.experienceSummary);
      payload.append('coverLetter', formData.coverLetter);
      payload.append('isInternshipApplication', String(isInternship));
      payload.append('website_hp', formData.website_hp);
      payload.append('business_url', formData.business_url);
      payload.append('_form_loaded_at', String(formLoadedAt));
      if (resumeFile) {
        payload.append('resume', resumeFile);
      }

      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        body: payload,
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        throw new Error(json.error || tr('Could not submit application.'));
      }

      setSubmittedRef(json.applicationRef);
      setSubmittedFileName(json.fileName || resumeFile?.name || tr('Resume attached'));
      toast({
        title: tr('Application submitted successfully'),
        description: `${tr('Confirmation Reference:')} ${json.applicationRef}`,
      });
    } catch (err: any) {
      toast({
        title: tr('Submission Failed'),
        description: err?.message || tr('Unable to send application right now.'),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 sm:p-10 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h3 className="text-2xl font-serif font-bold text-slate-900">
          <TranslatedText text="Application Confirmation" />
        </h3>
        <p className="text-sm sm:text-base text-slate-700 max-w-lg mx-auto">
          <TranslatedText text="Thank you," /> <strong>{formData.applicantName}</strong>.{' '}
          <TranslatedText text="Your application has been logged for review by the KonkanArabia HR desk:" />{' '}
          <strong>{jobTitle}</strong>.
        </p>
        <div className="inline-flex flex-col sm:flex-row gap-3 bg-white border border-emerald-200 rounded-2xl px-6 py-4 text-sm">
          <span>
            <TranslatedText text="Reference ID:" /> <strong className="font-mono text-[#004e7c]">{submittedRef}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>
            <TranslatedText text="Resume:" /> <strong>{submittedFileName}</strong>
          </span>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Anti-spam honeypot fields hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_hp}
          onChange={handleFieldChange}
        />
        <input
          type="text"
          name="business_url"
          tabIndex={-1}
          autoComplete="off"
          value={formData.business_url}
          onChange={handleFieldChange}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="applicantName" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="Full Name *" />
          </label>
          <Input
            id="applicantName"
            name="applicantName"
            value={formData.applicantName}
            onChange={handleFieldChange}
            placeholder={tr('Your full legal name')}
            disabled={isSubmitting}
            className="h-12 rounded-xl border-slate-200"
          />
          {errors.applicantName && <p className="text-xs font-semibold text-red-600">{errors.applicantName}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="Email Address *" />
          </label>
          <Input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleFieldChange}
            placeholder="candidate@example.com"
            disabled={isSubmitting}
            className="h-12 rounded-xl border-slate-200"
          />
          {errors.email && <p className="text-xs font-semibold text-red-600">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="Phone Number *" />
          </label>
          <PhoneInput
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            error={Boolean(errors.phone)}
            className="min-h-[48px] rounded-xl border-slate-200"
          />
          {errors.phone && <p className="text-xs font-semibold text-red-600">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="location" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="Current City / Country *" />
          </label>
          <Input
            id="location"
            name="location"
            value={formData.location}
            onChange={handleFieldChange}
            placeholder={tr('e.g., Navi Mumbai, Mapusa Goa, Dubai')}
            disabled={isSubmitting}
            className="h-12 rounded-xl border-slate-200"
          />
          {errors.location && <p className="text-xs font-semibold text-red-600">{errors.location}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="linkedinUrl" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="LinkedIn Profile (Optional)" />
          </label>
          <Input
            id="linkedinUrl"
            name="linkedinUrl"
            value={formData.linkedinUrl}
            onChange={handleFieldChange}
            placeholder="https://linkedin.com/in/your-profile"
            disabled={isSubmitting}
            className="h-12 rounded-xl border-slate-200"
          />
          {errors.linkedinUrl && <p className="text-xs font-semibold text-red-600">{errors.linkedinUrl}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="portfolioUrl" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            <TranslatedText text="Portfolio / Academic Profile (Optional)" />
          </label>
          <Input
            id="portfolioUrl"
            name="portfolioUrl"
            value={formData.portfolioUrl}
            onChange={handleFieldChange}
            placeholder="https://..."
            disabled={isSubmitting}
            className="h-12 rounded-xl border-slate-200"
          />
          {errors.portfolioUrl && <p className="text-xs font-semibold text-red-600">{errors.portfolioUrl}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="experienceSummary" className="text-xs font-bold uppercase tracking-wider text-slate-600">
          <TranslatedText text="Relevant Experience / Education Summary" />
        </label>
        <Input
          id="experienceSummary"
          name="experienceSummary"
          value={formData.experienceSummary}
          onChange={handleFieldChange}
          placeholder={tr('e.g., 2 years in outbound holiday planning OR Final-year Hospitality degree')}
          disabled={isSubmitting}
          className="h-12 rounded-xl border-slate-200"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="coverLetter" className="text-xs font-bold uppercase tracking-wider text-slate-600">
          <TranslatedText text="Cover Note & Suitability *" />
        </label>
        <Textarea
          id="coverLetter"
          name="coverLetter"
          rows={5}
          value={formData.coverLetter}
          onChange={handleFieldChange}
          placeholder={tr('Briefly describe your hospitality/travel background, availability, and preferred location...')}
          disabled={isSubmitting}
          className="rounded-xl border-slate-200 p-4"
        />
        {errors.coverLetter && <p className="text-xs font-semibold text-red-600">{errors.coverLetter}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor="resume" className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
          <TranslatedText text="Upload Resume / CV (.pdf, .doc, .docx — Max 2 MB) *" />
        </label>
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
              <FileUp className="h-5 w-5" />
            </div>
            <div className="text-sm">
              <p className="font-semibold text-slate-800">
                {resumeFile ? resumeFile.name : <TranslatedText text="Select your CV / Resume file" />}
              </p>
              <p className="text-xs text-slate-500">
                <TranslatedText text="Validated server-side by signature & size (2 MB max)" />
              </p>
            </div>
          </div>
          <Input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            disabled={isSubmitting}
            className="max-w-xs bg-white cursor-pointer"
          />
        </div>
        {errors.resume && (
          <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>{errors.resume}</span>
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto bg-gradient-to-r from-[#D9411A] to-[#BF840E] hover:from-[#b93514] hover:to-[#9c6a0b] text-white font-bold px-8 h-12 rounded-xl shadow-md"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            <TranslatedText text="Submitting Application..." />
          </>
        ) : (
          <TranslatedText text="Submit Application & Resume" />
        )}
      </Button>
    </form>
  );
}
