'use client';

import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function CustomerProfileClient({
  initialUser,
}: {
  initialUser: {
    name: string;
    email: string;
    phone?: string;
    city?: string;
    country?: string;
    preferredCurrency?: string;
  };
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: initialUser.name,
    phone: initialUser.phone || '',
    city: initialUser.city || '',
    country: initialUser.country || 'India',
    preferredCurrency: initialUser.preferredCurrency || 'INR',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/portal/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not update profile');
      }
      toast({ title: tr('Profile updated successfully') });
    } catch (err: any) {
      toast({
        title: tr('Update Failed'),
        description: err?.message || tr('Error saving profile'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Email (Account Login)" /></label>
          <Input value={initialUser.email} disabled className="h-11 rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Full Name *" /></label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Phone" /></label>
          <PhoneInput
            id="profile-phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="min-h-[44px] rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="City" /></label>
          <Input
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Country" /></label>
          <Input
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Preferred Quote Currency" /></label>
          <select
            value={formData.preferredCurrency}
            onChange={(e) => setFormData({ ...formData, preferredCurrency: e.target.value })}
            className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="AED">AED (د.إ)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>

      <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl px-6 h-11">
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
        <TranslatedText text="Save Changes" />
      </Button>
    </form>
  );
}
