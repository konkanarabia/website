'use client';

import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, Panel, StatusBadge, inputCls, primaryBtnCls } from '@/components/marketing/MarketingUI';

interface CalendarItem {
  id: string;
  title: string;
  entryType: string;
  channel?: string;
  date: string;
  status: string;
  reminderEnabled: boolean;
  source: string;
  notes?: string;
}

export default function ContentCalendarPage() {
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [entryType, setEntryType] = useState('campaign');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [channel, setChannel] = useState('Instagram + WhatsApp');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing/calendar', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load calendar');
      setItems(json.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load calendar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/marketing/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, entryType, date, channel, reminderEnabled: true }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Save failed');
      setTitle('');
      toast.success('Added to content calendar');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save entry');
    }
  };

  const remove = async (id: string) => {
    if (id.includes(':')) return;
    await fetch(`/api/admin/marketing/calendar/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <Panel title="Schedule Content / Reminder" subtitle="Unified timeline combining calendar entries, scheduled offers, blogs, and social posts">
        <form onSubmit={addEntry} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input required name="title" aria-label="Entry title" value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputCls} md:col-span-3`} placeholder="Campaign or reminder title" />
          <select name="entryType" aria-label="Entry type" value={entryType} onChange={(e) => setEntryType(e.target.value)} className={`${inputCls} md:col-span-2`}>
            <option value="campaign">Campaign</option>
            <option value="offer">Offer</option>
            <option value="blog">Blog</option>
            <option value="social">Social</option>
            <option value="audit">SEO Audit</option>
            <option value="reminder">Reminder</option>
          </select>
          <input name="channel" aria-label="Channel" value={channel} onChange={(e) => setChannel(e.target.value)} className={`${inputCls} md:col-span-3`} placeholder="Channel" />
          <input name="date" aria-label="Date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={`${inputCls} md:col-span-2`} />
          <button type="submit" className={`${primaryBtnCls} md:col-span-2`}>
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>
      </Panel>

      <Panel title={`Upcoming Schedule (${items.length})`}>
        {loading ? (
          <div className="h-32 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg" />
        ) : items.length === 0 ? (
          <EmptyState icon={CalendarIcon} title="Calendar is empty" description="Schedule an entry above or assign dates to Daily Offers, Blogs, or Social Posts." />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 shrink-0 text-center rounded-lg bg-slate-100 dark:bg-slate-800 py-1.5 px-2">
                    <p className="text-[11px] font-bold text-[#A7451F] dark:text-[#D1A054]">
                      {new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(item.date).getFullYear()}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {item.entryType} • {item.channel || item.source}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.source === 'calendar' ? (
                    <button type="button" onClick={() => remove(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
