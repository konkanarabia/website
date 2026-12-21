'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, CheckCircle2, FileUp, Loader2 } from 'lucide-react';
import { BrandName } from '@/components/BrandName';
import { LocaleSwitcher } from '@/components/locale-switcher';
import TranslatedText from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { PARTNER_TYPES, partnerRegisterSchema } from '@/lib/partner-validations';
import { formatZodErrors } from '@/lib/validations';

export default function PartnerRegisterPage() {
  const { toast } = useToast();
  const tr = useTranslate();
  const [submitting, setSubmitting] = useState(false);
  const [partnerRef, setPartnerRef] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [kycFile, setKycFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    partnerType: 'Hotels',
    city: '',
    country: 'India',
    licenseOrGstNumber: '',
    website: '',
    summary: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = partnerRegisterSchema.safeParse(formData);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      setErrors(errMap);
      toast({
        title: tr('Please check partner application details'),
        description: Object.values(errMap)[0],
        variant: 'destructive',
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => fd.append(k, String(v)));
      if (kycFile) {
        fd.append('kycDocument', kycFile);
        fd.append('kycTitle', 'Registration License / KYC');
      }

      const res = await fetch('/api/partner/register', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        throw new Error(json.error || 'Partner registration failed');
      }
      setPartnerRef(json.partnerRef);
      toast({ title: tr('Partner Application Submitted'), description: `${tr('Ref:')} ${json.partnerRef}` });
    } catch (err: any) {
      setErrors({ form: err?.message || tr('Unable to register right now') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 py-3 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={42} height={42} />
            <div>
              <BrandName className="text-lg font-serif font-black" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F274A]/80">
                <TranslatedText text="Partner & Vendor Onboarding" />
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold">
            <LocaleSwitcher className="h-8 w-8 rounded-lg border border-slate-200 text-[#004e7c]" />
            <Link href="/partner/login" className="text-[#0066a1] hover:underline">
              <TranslatedText text="Already Registered? Sign In" />
            </Link>
            <Link href="/" className="inline-flex items-center gap-1 text-slate-600 hover:text-[#004e7c]">
              <ArrowLeft className="h-4 w-4" /> <TranslatedText text="Back to Public Website" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-4xl py-10 sm:py-14">
        {partnerRef ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 sm:p-10 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              <TranslatedText text="Partner Onboarding Request Logged" />
            </h1>
            <p className="text-slate-700 max-w-lg mx-auto text-sm sm:text-base">
              <TranslatedText text="Your registration under" /> <strong><TranslatedText text={formData.partnerType} /></strong> ({formData.companyName}) <TranslatedText text="is queued for compliance & KYC review by KonkanArabia Admin." />
            </p>
            <div className="inline-block bg-white border border-emerald-200 rounded-2xl px-6 py-3 text-sm">
              <TranslatedText text="Partner Reference:" /> <strong className="font-mono text-[#004e7c]">{partnerRef}</strong>
            </div>
            <p className="text-xs text-slate-500">
              <TranslatedText text="Once Admin activates your account, sign in at" /> <Link href="/partner/login" className="font-bold text-[#0066a1] underline">/partner/login</Link>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6" noValidate>
            <div className="border-b border-slate-100 pb-4">
              <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <TranslatedText text="Become a KonkanArabia Partner" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-2">
                <TranslatedText text="Partner & Vendor Registration" />
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                <TranslatedText text="Open to Hotels, Resorts, Vehicle Owners, Drivers, Travel Agents, Restaurant Franchisees, Tourism Operators, and Business Partners." />
              </p>
            </div>

            {errors.form && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
                {errors.form}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Partner Category *" /></label>
                <select
                  value={formData.partnerType}
                  onChange={(e) => setFormData({ ...formData, partnerType: e.target.value })}
                  className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white font-semibold"
                >
                  {PARTNER_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {tr(pt)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Business / Operator Name *" /></label>
                <Input
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder={tr('Property, Fleet, Agency or Entity Name')}
                  className="h-11 rounded-xl"
                />
                {errors.companyName && <p className="text-xs text-red-600">{errors.companyName}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Primary Contact Person *" /></label>
                <Input
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  className="h-11 rounded-xl"
                />
                {errors.contactName && <p className="text-xs text-red-600">{errors.contactName}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Business Email *" /></label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-11 rounded-xl"
                />
                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Phone Number *" /></label>
                <PhoneInput
                  id="prt-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  error={Boolean(errors.phone)}
                  className="min-h-[44px] rounded-xl"
                />
                {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Operating City / State *" /></label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder={tr('e.g., Mapusa Goa, Malvan, Dubai')}
                  className="h-11 rounded-xl"
                />
                {errors.city && <p className="text-xs text-red-600">{errors.city}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="GSTIN / Trade / Commercial License (Optional)" /></label>
                <Input
                  value={formData.licenseOrGstNumber}
                  onChange={(e) => setFormData({ ...formData, licenseOrGstNumber: e.target.value })}
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Website URL (Optional)" /></label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://..."
                  className="h-11 rounded-xl"
                />
                {errors.website && <p className="text-xs text-red-600">{errors.website}</p>}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Services / Inventory Overview *" /></label>
              <Textarea
                rows={3}
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder={tr('Describe rooms count, commercial vehicle models, agency markets, or culinary expertise...')}
                className="rounded-xl"
              />
              {errors.summary && <p className="text-xs text-red-600">{errors.summary}</p>}
            </div>

            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm">
                <FileUp className="h-5 w-5 text-[#0066a1]" />
                <div>
                  <p className="font-bold text-slate-800"><TranslatedText text="Optional Initial KYC / Trade License (.pdf, .png, .jpg)" /></p>
                  <p className="text-xs text-slate-500"><TranslatedText text="Or submit KYC documents later after account approval (Max 4 MB)" /></p>
                </div>
              </div>
              <Input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setKycFile(e.target.files?.[0] ?? null)}
                className="max-w-xs bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Portal Password *" /></label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={tr('Min 8 chars, letters & numbers')}
                  className="h-11 rounded-xl"
                />
                {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Confirm Password *" /></label>
                <Input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="h-11 rounded-xl"
                />
                {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword}</p>}
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto bg-gradient-to-r from-[#D9411A] to-[#BF840E] text-white font-bold px-8 h-12 rounded-xl"
            >
              {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Partner Registration" />}
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
