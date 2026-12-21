'use client';

import { useState } from 'react';
import { Loader2, Megaphone, Pin, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface AnnouncementItem {
  _id: string;
  title: string;
  category: string;
  content: string;
  authorName: string;
  isPinned: boolean;
  createdAt: string;
}

export default function EmployeeAnnouncementsClient({
  initialItems,
  canPublish,
}: {
  initialItems: AnnouncementItem[];
  canPublish: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [items, setItems] = useState<AnnouncementItem[]>(initialItems);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Company',
    content: '',
    isPinned: false,
  });

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/employee/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not publish announcement');
      }
      setItems((prev) => [json.announcement, ...prev]);
      setFormData({ title: '', category: 'Company', content: '', isPinned: false });
      toast({ title: tr('Announcement Published') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {canPublish && (
        <form onSubmit={handlePublish} className="bg-white rounded-3xl border border-amber-200 shadow-soft p-6 space-y-4">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0066a1]" />
            <TranslatedText text="Post Company Announcement (HR / Admin)" />
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={tr('Announcement Headline *')}
              required
              className="md:col-span-2"
            />
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="Company">{tr('Company Update')}</option>
              <option value="HR & Policy">{tr('HR & Policy')}</option>
              <option value="Operations">{tr('Operations Notice')}</option>
              <option value="Events">{tr('Internal Events')}</option>
            </select>
          </div>
          <Textarea
            rows={3}
            required
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder={tr('Write memo or announcement details...')}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={formData.isPinned}
                onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
              />
              <span><TranslatedText text="Pin to top of announcements" /></span>
            </label>
            <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Publish Memo" />}
            </Button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Megaphone className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No internal announcements published yet." /></p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <article key={a._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] px-2.5 py-0.5 font-bold uppercase">
                    <TranslatedText text={a.category} />
                  </span>
                  {a.isPinned && (
                    <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                      <Pin className="h-3 w-3" /> <TranslatedText text="Pinned" />
                    </span>
                  )}
                </div>
                <span className="text-slate-400">
                  <TranslatedText text="By" /> {a.authorName} • {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-lg font-serif font-bold text-slate-900">{a.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{a.content}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
