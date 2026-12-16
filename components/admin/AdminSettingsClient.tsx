'use client';

import { useState } from 'react';
import { Loader2, Save, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { updateSiteSettingsAdmin } from '@/app/actions/admin-hub';

export default function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: any;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    announcementBanner: initialSettings?.announcementBanner || '',
    showAnnouncementBanner: Boolean(initialSettings?.showAnnouncementBanner),
    supportPhoneIndia: initialSettings?.supportPhoneIndia || '+91-9370528517',
    supportPhoneGoa: initialSettings?.supportPhoneGoa || '+91 86258 07465',
    supportPhoneUAE: initialSettings?.supportPhoneUAE || '+971-555995260',
    primaryEmail: initialSettings?.primaryEmail || 'bookings@konkanarabiahospitalitygroup.com',
    defaultCurrency: initialSettings?.defaultCurrency || 'INR',
    maintenanceNotice: initialSettings?.maintenanceNotice || '',
    legalCounselReviewed: Boolean(initialSettings?.legalCounselReviewed),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettingsAdmin(formData);
      toast({ title: 'Website Settings Saved' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-5 max-w-3xl">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
        <Settings className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-bold text-gray-900">Global Platform Configuration</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-gray-500">India Primary Phone</label>
          <Input value={formData.supportPhoneIndia} onChange={(e) => setFormData({ ...formData, supportPhoneIndia: e.target.value })} required />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-gray-500">Goa PedneCar Phone</label>
          <Input value={formData.supportPhoneGoa} onChange={(e) => setFormData({ ...formData, supportPhoneGoa: e.target.value })} required />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-gray-500">UAE Support Phone</label>
          <Input value={formData.supportPhoneUAE} onChange={(e) => setFormData({ ...formData, supportPhoneUAE: e.target.value })} required />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-gray-500">Primary Booking Email</label>
          <Input type="email" value={formData.primaryEmail} onChange={(e) => setFormData({ ...formData, primaryEmail: e.target.value })} required />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-bold uppercase text-gray-500">Top Announcement Banner Text</label>
          <Input value={formData.announcementBanner} onChange={(e) => setFormData({ ...formData, announcementBanner: e.target.value })} placeholder="Optional public banner text" />
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.showAnnouncementBanner}
            onChange={(e) => setFormData({ ...formData, showAnnouncementBanner: e.target.checked })}
          />
          <span>Display Public Announcement Banner</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.legalCounselReviewed}
            onChange={(e) => setFormData({ ...formData, legalCounselReviewed: e.target.checked })}
          />
          <span>Legal Policy Counsel Sign-Off Recorded</span>
        </label>
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
        Save Settings
      </Button>
    </form>
  );
}
