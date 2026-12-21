'use client';

import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function PartnerProfileClient({
  initialProfile,
}: {
  initialProfile: {
    partnerRef: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    partnerType: string;
    city: string;
    country: string;
    licenseOrGstNumber?: string;
    website?: string;
    summary: string;
  };
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    companyName: initialProfile.companyName,
    contactName: initialProfile.contactName,
    phone: initialProfile.phone,
    city: initialProfile.city,
    country: initialProfile.country,
    licenseOrGstNumber: initialProfile.licenseOrGstNumber || '',
    website: initialProfile.website || '',
    summary: initialProfile.summary,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/partner/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Update failed');
      toast({ title: tr('Partner profile updated') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4 max-w-3xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Partner Ref / Type" /></label>
          <Input value={`${initialProfile.partnerRef} • ${initialProfile.partnerType}`} disabled className="bg-slate-100" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Registered Email" /></label>
          <Input value={initialProfile.email} disabled className="bg-slate-100" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Company / Entity Name *" /></label>
          <Input
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Primary Contact Name *" /></label>
          <Input
            value={formData.contactName}
            onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Phone *" /></label>
          <PhoneInput
            id="prt-prof-phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="City *" /></label>
          <Input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="GSTIN / Trade License" /></label>
          <Input
            value={formData.licenseOrGstNumber}
            onChange={(e) => setFormData({ ...formData, licenseOrGstNumber: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Website" /></label>
          <Input value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Partner Description *" /></label>
        <Textarea rows={3} value={formData.summary} onChange={(e) => setFormData({ ...formData, summary: e.target.value })} required />
      </div>
      <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl px-6">
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
        <TranslatedText text="Save Business Profile" />
      </Button>
    </form>
  );
}
