'use client';

import { useState } from 'react';
import { Loader2, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface TrackedApplication {
  referenceId: string;
  applicantName: string;
  category: string;
  region: string;
  status: string;
  submittedAt?: string;
}

export default function FranchiseTrackWidget() {
  const tr = useTranslate();
  const [referenceId, setReferenceId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedApplication | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/franchise-track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceId, email }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || tr('Could not locate application.'));
      }
      setResult(json.application);
    } catch (err: any) {
      setError(err?.message || tr('Unable to fetch status right now.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-10 space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-serif font-bold text-slate-900">
          <TranslatedText text="Track Your Franchise Enquiry" />
        </h2>
        <p className="text-sm text-slate-600">
          <TranslatedText text="Enter the Application Reference ID generated upon submission along with your registered applicant email." />
        </p>
      </div>

      <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="track-ref" className="text-xs font-bold uppercase text-slate-500">
            <TranslatedText text="Reference ID *" />
          </label>
          <Input
            id="track-ref"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            placeholder={tr('24-character Enquiry Reference ID')}
            required
            className="h-11 rounded-xl border-slate-200 font-mono text-sm"
          />
        </div>
        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="track-email" className="text-xs font-bold uppercase text-slate-500">
            <TranslatedText text="Applicant Email *" />
          </label>
          <Input
            id="track-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="applicant@company.com"
            required
            className="h-11 rounded-xl border-slate-200"
          />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={loading} className="w-full h-11 bg-[#004e7c] text-white font-bold rounded-xl">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Search className="h-4 w-4 mr-1.5" /><TranslatedText text="Check" /></>}
          </Button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center gap-2.5 text-sm text-red-700 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="h-5 w-5" />
              <span><TranslatedText text="Application Found" /></span>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-[#004e7c] border border-emerald-200">
              <TranslatedText text="Status:" /> {result.status}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-2">
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold"><TranslatedText text="Applicant" /></p>
              <p className="font-bold text-slate-900">{result.applicantName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold"><TranslatedText text="Format / Category" /></p>
              <p className="font-bold text-slate-900">{result.category}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold"><TranslatedText text="Target Region / Submitted" /></p>
              <p className="font-bold text-slate-900">
                {result.region} {result.submittedAt ? `• ${result.submittedAt}` : ''}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
