'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Sparkles, Trash2 } from 'lucide-react';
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

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  topic: string;
  targetKeywords: string[];
  seoTitle: string;
  metaDescription: string;
  outline: string[];
  contentMarkdown: string;
  excerpt: string;
  faqs: { question: string; answer: string }[];
  internalLinkSuggestions: { anchorText: string; targetUrl: string; reason: string }[];
  imagePrompts: string[];
  articleSchemaJson: string;
  readability?: {
    wordCount: number;
    readingTimeMinutes: number;
    fleschReadingEase: number;
    gradeLabel: string;
    qualityChecks: { label: string; passed: boolean; note: string }[];
  };
  status: string;
}

export default function AiBlogGeneratorPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState('Best Time to Visit Devbag & Malvan Konkan Coast from Navi Mumbai');
  const [primaryKeyword, setPrimaryKeyword] = useState('Devbag beach resort Malvan');
  const [tone, setTone] = useState<'seo_guide' | 'luxury' | 'family_friendly' | 'informative'>('seo_guide');
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<Partial<BlogPostItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing/blog', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load blog posts');
      setPosts(json.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/marketing/blog/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, primaryKeyword, tone, targetWordCount: 900 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Generation failed');
      setDraft({ ...json.generated, topic });
      toast.success(`Blog draft ready (${json.model})`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const saveDraft = async () => {
    if (!draft?.title) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/marketing/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draft.title,
          topic: draft.topic || topic,
          targetKeywords: draft.targetKeywords || [],
          seoTitle: draft.seoTitle || '',
          metaDescription: draft.metaDescription || '',
          outline: draft.outline || [],
          contentMarkdown: draft.contentMarkdown || '',
          excerpt: draft.excerpt || '',
          faqs: draft.faqs || [],
          internalLinkSuggestions: draft.internalLinkSuggestions || [],
          imagePrompts: draft.imagePrompts || [],
          status: 'draft',
          aiGenerated: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Save failed');
      toast.success('Blog draft saved in MongoDB (never auto-published)');
      setDraft(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save blog');
    } finally {
      setSaving(false);
    }
  };

  const approve = async (id: string) => {
    const res = await fetch(`/api/admin/marketing/blog/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' }),
    });
    if (res.ok) {
      toast.success('Article approved for manual export');
      load();
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/marketing/blog/${id}`, { method: 'DELETE' });
    load();
  };

  const exportMarkdown = (p: Partial<BlogPostItem>) => {
    const md = [
      `---`,
      `title: "${p.title || ''}"`,
      `seoTitle: "${p.seoTitle || ''}"`,
      `metaDescription: "${p.metaDescription || ''}"`,
      `keywords: ${JSON.stringify(p.targetKeywords || [])}`,
      `---`,
      '',
      p.contentMarkdown || '',
      '',
      p.faqs?.length ? '## Frequently Asked Questions\n' + p.faqs.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n') : '',
      p.articleSchemaJson ? `\n\n<!-- Article JSON-LD -->\n<script type="application/ld+json">\n${p.articleSchemaJson}\n</script>` : '',
    ].join('\n');
    downloadTextFile(`${p.slug || 'blog-draft'}.md`, md, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <Panel title="AI Blog Generator (Gemini)" subtitle="Creates outlines, long-form Markdown, FAQs, internal link ideas, image prompts, Article Schema & readability checks">
        <form onSubmit={generate} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input required value={topic} onChange={(e) => setTopic(e.target.value)} className={`${inputCls} md:col-span-6`} placeholder="Blog topic" />
            <input value={primaryKeyword} onChange={(e) => setPrimaryKeyword(e.target.value)} className={`${inputCls} md:col-span-3`} placeholder="Primary keyword" />
            <select value={tone} onChange={(e) => setTone(e.target.value as typeof tone)} className={`${inputCls} md:col-span-3`}>
              <option value="seo_guide">SEO Travel Guide</option>
              <option value="luxury">Coastal Luxury</option>
              <option value="family_friendly">Family Friendly</option>
              <option value="informative">Informative</option>
            </select>
          </div>
          <button type="submit" disabled={generating} className={primaryBtnCls}>
            <Sparkles className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Writing Full Article Draft…' : 'Generate Complete SEO Blog Draft'}
          </button>
        </form>
      </Panel>

      {draft ? (
        <Panel
          title={`Preview Draft: ${draft.title}`}
          subtitle={
            draft.readability
              ? `${draft.readability.wordCount} words • ${draft.readability.readingTimeMinutes} min read • Flesch ${draft.readability.fleschReadingEase} (${draft.readability.gradeLabel})`
              : undefined
          }
          action={
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => exportMarkdown(draft)} className={secondaryBtnCls}>
                <Download className="w-4 h-4" /> Export MD
              </button>
              <button type="button" disabled={saving} onClick={saveDraft} className={primaryBtnCls}>
                {saving ? 'Saving…' : 'Save Draft to DB'}
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
            <div className="lg:col-span-2 space-y-3">
              <div>
                <label className="font-bold uppercase text-slate-500 block mb-1">SEO Title & Meta</label>
                <input value={draft.seoTitle || ''} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} className={`${inputCls} mb-2`} />
                <textarea rows={2} value={draft.metaDescription || ''} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="font-bold uppercase text-slate-500 block mb-1">Markdown Body (editable)</label>
                <textarea rows={14} value={draft.contentMarkdown || ''} onChange={(e) => setDraft({ ...draft, contentMarkdown: e.target.value })} className={`${inputCls} font-mono text-xs`} />
              </div>
            </div>
            <div className="space-y-4">
              {draft.readability?.qualityChecks ? (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
                  <p className="font-bold uppercase text-slate-500">Quality Checks</p>
                  {draft.readability.qualityChecks.map((c, i) => (
                    <div key={i} className="flex items-start justify-between gap-2">
                      <span className={c.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
                        {c.passed ? '✓' : '•'} {c.label}
                      </span>
                      <span className="text-slate-400 shrink-0">{c.note}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {draft.internalLinkSuggestions?.length ? (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1">
                  <p className="font-bold uppercase text-slate-500">Internal Link Ideas</p>
                  {draft.internalLinkSuggestions.map((l, i) => (
                    <p key={i}>
                      <strong>{l.anchorText}</strong> → <code className="text-[11px]">{l.targetUrl}</code>
                    </p>
                  ))}
                </div>
              ) : null}
              {draft.imagePrompts?.length ? (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <p className="font-bold uppercase text-slate-500">Image Prompts</p>
                  {draft.imagePrompts.map((p, i) => (
                    <p key={i} className="italic text-slate-600 dark:text-slate-300">{p}</p>
                  ))}
                </div>
              ) : null}
              {draft.articleSchemaJson ? (
                <div className="p-3 rounded-lg bg-slate-900 text-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[10px] uppercase">Article JSON-LD</span>
                    <CopyButton text={draft.articleSchemaJson} />
                  </div>
                  <pre className="text-[10px] overflow-x-auto max-h-40">{draft.articleSchemaJson}</pre>
                </div>
              ) : null}
            </div>
          </div>
        </Panel>
      ) : null}

      <Panel title={`Saved Blog Articles (${posts.length})`}>
        {loading ? (
          <div className="h-24 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg" />
        ) : posts.length === 0 ? (
          <EmptyState icon={FileText} title="No saved blog posts yet" description="Generate a blog draft above and click Save Draft to DB." />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {posts.map((p) => (
              <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{p.title}</p>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.readability?.wordCount ?? 0} words • Flesch {p.readability?.fleschReadingEase ?? 0} • {p.targetKeywords.slice(0, 3).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => exportMarkdown(p)} className={secondaryBtnCls}>
                    <Download className="w-3.5 h-3.5" /> MD
                  </button>
                  {p.status !== 'approved' ? (
                    <button type="button" onClick={() => approve(p.id)} className={primaryBtnCls}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                  ) : null}
                  <button type="button" onClick={() => remove(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
