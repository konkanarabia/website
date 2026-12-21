'use client';

import { useState } from 'react';
import { Building2, Loader2, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface DepartmentItem {
  code: string;
  name: string;
  headName?: string;
  location: string;
  description: string;
}

export default function EmployeeDepartmentsClient({
  initialDepartments,
  canManage,
}: {
  initialDepartments: DepartmentItem[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [departments, setDepartments] = useState<DepartmentItem[]>(initialDepartments);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    headName: '',
    location: 'Navi Mumbai HQ',
    description: '',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/employee/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not save department');
      }
      setDepartments((prev) => {
        const clean = prev.filter((d) => d.code !== json.department.code);
        return [json.department, ...clean];
      });
      setFormData({ code: '', name: '', headName: '', location: 'Navi Mumbai HQ', description: '' });
      toast({ title: tr('Department Saved') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {canManage && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0066a1]" />
            <TranslatedText text="Add / Update Department (Manager / HR)" />
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Input
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder={tr('Code (e.g. TOURS)')}
              required
            />
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={tr('Department Name')}
              required
            />
            <Input
              value={formData.headName}
              onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
              placeholder={tr('Head Name (Optional)')}
            />
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder={tr('Location')}
              required
            />
          </div>
          <Textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder={tr('Department scope and responsibilities')}
            required
          />
          <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl">
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Save Department" />}
          </Button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((d) => (
          <div key={d.code} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#004e7c] bg-[#004e7c]/10 px-2.5 py-0.5 rounded-full">
                {d.code}
              </span>
              <Building2 className="h-4 w-4 text-amber-600" />
            </div>
            <h3 className="text-lg font-serif font-bold text-slate-900">{d.name}</h3>
            <p className="text-xs font-semibold text-slate-500">
              {d.location} {d.headName ? `• ${tr('Lead:')} ${d.headName}` : ''}
            </p>
            <p className="text-sm text-slate-600 pt-1">{d.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
