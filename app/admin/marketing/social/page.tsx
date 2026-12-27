'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share2, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  CopyButton,
  EmptyState,
  Panel,
  StatusBadge,
  downloadTextFile,
  inputCls,
  primaryBtnCls,
  secondaryBtnCls,
} from '@/components/marketing/MarketingUI';

interface SocialPostItem {
  id: string;
  platform: 'instagram' | 'facebook' | 'linkedin' | 'x' | 'whatsapp';
  campaignType: string;
  campaignName: string;
  title: string;
  caption: string;
  hashtags: string[];
  cta: string;
  status: string;
}

const ALL_PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x', 'whatsapp'] as const;
const PLATFORM_LABELS: Record<(typeof ALL_PLATFORMS)[number], string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  x: 'X',
  whatsapp: 'WhatsApp',
};

export default function SocialMediaPage() {
  const [items, setItems] = useState<SocialPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'instagram',
    'facebook',
    'whatsapp',
  ]);
  const [campaignType, setCampaignType] = useState('holiday_package');
  const [campaignName, setCampaignName] = useState('Konkan Coastal Escape');
  const [brief, setBrief] = useState(
    'Promote 3D/2N Konkan & Malvan beach resort stays plus PedneCar Goa airport transfers. Booking via WhatsApp +91-9370528517.',
  );
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing/social', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load social posts');
      setItems(json.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  };

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlatforms.length === 0) {
      toast.error('Select at least one platform');
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/marketing/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platforms: selectedPlatforms,
          campaignType,
          campaignName,
          brief,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Generation failed');

      for (const post of json.posts || []) {
        await fetch('/api/admin/marketing/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...post,
            campaignType,
            campaignName,
            status: 'draft',
            aiGenerated: true,
          }),
        });
      }
      toast.success(`Saved ${json.posts.length} platform-native drafts (${json.model})`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const approve = async (id: string) => {
    const res = await fetch(`/api/admin/marketing/social/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' }),
    });
    if (res.ok) {
      toast.success('Post approved');
      load();
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/marketing/social/${id}`, { method: 'DELETE' });
    load();
  };

  const exportMd = () => {
    const md = items
      .map(
        (p) =>
          `## [${p.platform.toUpperCase()}] ${p.title}\n**Campaign:** ${p.campaignName} | **Status:** ${p.status}\n\n${p.caption}\n\n**CTA:** ${p.cta}\n**Hashtags:** ${p.hashtags.join(' ')}\n`,
      )
      .join('\n---\n\n');
    downloadTextFile('konkanarabia-social-posts.md', md, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Social Media Content Studio</h2>
          <p className="text-xs text-slate-500">Instagram, Facebook, LinkedIn, X & WhatsApp broadcasts — manual copy/export only.</p>
        </div>
        <button type="button" onClick={exportMd} disabled={items.length === 0} className={secondaryBtnCls}>
          <Download className="w-4 h-4" /> Export MD
        </button>
      </div>

      <Panel title="Generate Multi-Platform Campaign (Gemini)">
        <form onSubmit={generate} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => togglePlatform(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  selectedPlatforms.includes(p)
                    ? 'bg-[#A7451F] text-white border-[#A7451F]'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {PLATFORM_LABELS[p]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className={inputCls} placeholder="Campaign name" />
            <select value={campaignType} onChange={(e) => setCampaignType(e.target.value)} className={inputCls}>
              <option value="daily_promo">Daily Promotion</option>
              <option value="offer_announcement">Offer Announcement</option>
              <option value="festival">Festival Promotion</option>
              <option value="holiday_package">Holiday Package</option>
              <option value="hospitality">Hospitality / Resort</option>
              <option value="fleet_pednecar">PedneCar Fleet</option>
              <option value="travel_tip">Travel Tip</option>
            </select>
          </div>
          <textarea required rows={3} value={brief} onChange={(e) => setBrief(e.target.value)} className={inputCls} />
          <button type="submit" disabled={generating} className={primaryBtnCls}>
            <Sparkles className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Drafting Campaign…' : `Generate ${selectedPlatforms.length} Platform Posts`}
          </button>
        </form>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {loading ? (
          <div className="h-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        ) : items.length === 0 ? (
          <Panel className="lg:col-span-2">
            <EmptyState icon={Share2} title="No social drafts yet" description="Choose platforms above and generate a multi-channel campaign with Gemini." />
          </Panel>
        ) : (
          items.map((p) => (
            <Panel
              key={p.id}
              title={p.title}
              subtitle={`${p.platform.toUpperCase()} • ${p.campaignName}`}
              action={<StatusBadge status={p.status} />}
            >
              <div className="space-y-3 text-xs">
                <p className="whitespace-pre-line leading-relaxed">{p.caption}</p>
                {p.cta ? (
                  <p className="font-semibold text-[#A7451F] dark:text-[#D1A054]">CTA: {p.cta}</p>
                ) : null}
                {p.hashtags?.length ? (
                  <p className="text-sky-700 dark:text-sky-400">{p.hashtags.join(' ')}</p>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <CopyButton
                    text={`${p.caption}\n\n${p.cta}\n\n${(p.hashtags || []).join(' ')}`.trim()}
                    label="Copy Post"
                  />
                  <div className="flex items-center gap-1.5">
                    {p.status !== 'approved' ? (
                      <button type="button" onClick={() => approve(p.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    ) : null}
                    <button type="button" onClick={() => remove(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Panel>
          ))
        )}
      </div>
    </div>
  );
}
