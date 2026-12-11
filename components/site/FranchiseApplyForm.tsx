'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { franchiseFormSchema, formatZodErrors } from '@/lib/validations';

export default function FranchiseApplyForm() {
  const { toast } = useToast();
  const [formLoadedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    fname: '',
    company: '',
    email: '',
    phone: '',
    country: 'India',
    itype: 'First-Time Franchise Operator',
    format: 'Mumbai to Malabar Food Express (QSR)',
    budget: 'INR 15–30 Lakhs / Standard Format',
    message: '',
    website_hp: '',
    business_url: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formData, _form_loaded_at: formLoadedAt };
    const parsed = franchiseFormSchema.safeParse(payload);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      setErrors(errMap);
      toast({
        title: 'Please verify required fields',
        description: Object.values(errMap)[0],
        variant: 'destructive',
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/franchise-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit application');
      }
      setSubmittedRef(json.referenceId || 'LOGGED');
      toast({
        title: 'Franchise Application Received',
        description: json.referenceId
          ? `Reference ID: ${json.referenceId}`
          : 'Our Business Development desk will respond shortly.',
      });
    } catch (err: any) {
      toast({
        title: 'Submission Failed',
        description: err?.message || 'Unable to submit franchise application.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 sm:p-10 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h2 className="text-2xl font-serif font-bold text-slate-900">
          Franchise Application Logged
        </h2>
        <p className="text-sm sm:text-base text-slate-700 max-w-lg mx-auto">
          Thank you, <strong>{formData.fname}</strong>. Your inquiry for{' '}
          <strong>{formData.format}</strong> has been forwarded to Navi Mumbai HQ Business Development.
        </p>
        {submittedRef !== 'LOGGED' && (
          <div className="inline-block bg-white border border-emerald-200 rounded-2xl px-5 py-3 text-sm">
            Tracking Reference ID:{' '}
            <strong className="font-mono text-[#004e7c]">{submittedRef}</strong>
          </div>
        )}
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link href="/franchise/track">
            <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
              Track Application Status
            </Button>
          </Link>
          <Button type="button" variant="outline" onClick={() => setSubmittedRef(null)} className="rounded-xl">
            Submit Another Application
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-5"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="website_hp"
          tabIndex={-1}
          value={formData.website_hp}
          onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
        />
        <input
          type="text"
          name="business_url"
          tabIndex={-1}
          value={formData.business_url}
          onChange={(e) => setFormData({ ...formData, business_url: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Full Name *</label>
          <Input
            value={formData.fname}
            onChange={(e) => setFormData({ ...formData, fname: e.target.value })}
            placeholder="Applicant legal name"
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.fname && <p className="text-xs font-semibold text-red-600">{errors.fname}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Company / Entity (Optional)</label>
          <Input
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            placeholder="Existing hospitality or retail entity"
            className="h-11 rounded-xl border-slate-200"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Applicant Email *</label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="applicant@company.com"
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.email && <p className="text-xs font-semibold text-red-600">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Phone *</label>
          <PhoneInput
            id="franchise-apply-phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={Boolean(errors.phone)}
            className="min-h-[44px] rounded-xl border-slate-200"
          />
          {errors.phone && <p className="text-xs font-semibold text-red-600">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Target Country / City *</label>
          <Input
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            placeholder="e.g., India — Navi Mumbai, Goa, UAE"
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.country && <p className="text-xs font-semibold text-red-600">{errors.country}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Investor / Operator Profile *</label>
          <select
            value={formData.itype}
            onChange={(e) => setFormData({ ...formData, itype: e.target.value })}
            className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="First-Time Franchise Operator">First-Time Franchise Operator</option>
            <option value="Existing Restaurant / Hospitality Owner">Existing Restaurant / Hospitality Owner</option>
            <option value="Commercial Real-Estate / Property Owner">Commercial Real-Estate / Property Owner</option>
            <option value="Multi-Unit / Area Investor">Multi-Unit / Area Investor</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Preferred Brand Format *</label>
          <select
            value={formData.format}
            onChange={(e) => setFormData({ ...formData, format: e.target.value })}
            className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="Mumbai to Malabar Food Express (QSR)">Mumbai to Malabar Food Express (QSR)</option>
            <option value="Suvarna's Konkan Swad (Full Dining)">Suvarna&apos;s Konkan Swad (Full Dining)</option>
            <option value="Hospitality / Boutique Resort Partner">Hospitality / Boutique Resort Partner</option>
            <option value="PedneCar Regional Fleet Partner">PedneCar Regional Fleet Partner</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500">Indicative Capital Readiness *</label>
          <select
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="Below INR 15 Lakhs">Below INR 15 Lakhs</option>
            <option value="INR 15–30 Lakhs / Standard Format">INR 15–30 Lakhs / Standard Format</option>
            <option value="INR 30–60 Lakhs / Dine-In Format">INR 30–60 Lakhs / Dine-In Format</option>
            <option value="Above INR 60 Lakhs / Multi-Unit or Resort">Above INR 60 Lakhs / Multi-Unit or Resort</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase text-slate-500">
          Premises Summary, Carpet Area (sq. ft.) &amp; Background Notes
        </label>
        <Textarea
          rows={4}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Tell us about your city corridor, available space, hospitality experience, and timeline..."
          className="rounded-xl border-slate-200"
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="bg-gradient-to-r from-[#D9411A] to-[#BF840E] hover:from-[#b93514] hover:to-[#9c6a0b] text-white font-bold px-8 h-12 rounded-xl shadow-md"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Submitting Application...
          </>
        ) : (
          'Submit Franchise Application'
        )}
      </Button>
    </form>
  );
}
