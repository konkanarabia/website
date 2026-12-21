'use client';

import { useState } from 'react';
import { Briefcase, Loader2, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface PartnerServiceItem {
  _id: string;
  title: string;
  category: string;
  location: string;
  indicativeRateINR: number;
  rateUnit: string;
  description: string;
  isActive: boolean;
}

export default function PartnerServicesClient({
  initialServices,
  defaultCategory,
}: {
  initialServices: PartnerServiceItem[];
  defaultCategory: string;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [services, setServices] = useState<PartnerServiceItem[]>(initialServices);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: defaultCategory,
    location: '',
    indicativeRateINR: 2500,
    rateUnit: 'Per Night / Trip',
    description: '',
    isActive: true,
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/partner/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Could not add service');

      setServices((prev) => [json.service, ...prev]);
      setFormData({ ...formData, title: '', location: '', description: '' });
      toast({ title: tr('Partner Service Listed') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    const res = await fetch(`/api/partner/services/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    });
    if (res.ok) {
      setServices((prev) => prev.map((s) => (s._id === id ? { ...s, isActive: !current } : s)));
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/partner/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s._id !== id));
      toast({ title: tr('Service removed') });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#0066a1]" />
          <TranslatedText text="Publish Partner Service / Inventory" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder={tr('Service Title (e.g., Deluxe Cottage / Rumion Airport Drop)')}
            required
          />
          <Input
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder={tr('Operating City / Zone')}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              value={formData.indicativeRateINR}
              onChange={(e) => setFormData({ ...formData, indicativeRateINR: Number(e.target.value) })}
              placeholder={tr('Rate INR')}
            />
            <Input
              value={formData.rateUnit}
              onChange={(e) => setFormData({ ...formData, rateUnit: e.target.value })}
              placeholder={tr('Unit')}
            />
          </div>
        </div>
        <Textarea
          rows={2}
          required
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder={tr('Amenities, capacity, inclusions & blackout notes...')}
        />
        <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl">
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Save Listing" />}
        </Button>
      </form>

      {services.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Briefcase className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No partner inventory added yet." /></p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-amber-700">{s.location} • {s.category}</span>
                  <h3 className="font-serif font-bold text-lg text-slate-900">{s.title}</h3>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${s.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  <TranslatedText text={s.isActive ? 'Active' : 'Paused'} />
                </span>
              </div>
              <p className="text-sm text-slate-600">{s.description}</p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="font-bold text-[#004e7c] text-sm">
                  ₹{Number(s.indicativeRateINR || 0).toLocaleString('en-IN')} / {s.rateUnit}
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => toggleActive(s._id, s.isActive)} className="rounded-xl">
                    <TranslatedText text={s.isActive ? 'Pause' : 'Activate'} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(s._id)} className="text-red-600 hover:bg-red-50 rounded-xl">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
