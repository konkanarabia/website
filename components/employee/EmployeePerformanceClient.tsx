'use client';

import { useState } from 'react';
import { Award, Loader2, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface PerfReviewItem {
  _id: string;
  userId: string;
  employeeName: string;
  department?: string;
  cycleLabel: string;
  goalsSummary: string;
  selfAssessment: string;
  managerFeedback?: string;
  rating?: number;
  reviewerName?: string;
  status: string;
}

export default function EmployeePerformanceClient({
  initialReviews,
  canGrade,
}: {
  initialReviews: PerfReviewItem[];
  canGrade: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [reviews, setReviews] = useState<PerfReviewItem[]>(initialReviews);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    cycleLabel: 'H2 2026',
    goalsSummary: '',
    selfAssessment: '',
  });

  const [gradeMap, setGradeMap] = useState<Record<string, { rating: number; feedback: string }>>({});

  const handleSelfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/employee/performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Submission failed');
      }
      setReviews((prev) => [json.review, ...prev]);
      setFormData({ cycleLabel: 'H2 2026', goalsSummary: '', selfAssessment: '' });
      toast({ title: tr('Self-Assessment Submitted') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGrade = async (id: string) => {
    const entry = gradeMap[id] || { rating: 4, feedback: '' };
    if (!entry.feedback.trim()) {
      toast({ title: tr('Please enter manager feedback'), variant: 'destructive' });
      return;
    }
    const res = await fetch(`/api/employee/performance/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: entry.rating, managerFeedback: entry.feedback }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast({ title: tr('Error'), description: json.error, variant: 'destructive' });
      return;
    }
    setReviews((prev) => prev.map((r) => (r._id === id ? json.review : r)));
    toast({ title: tr('Performance Review Completed') });
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSelfSubmit} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text="Submit Self-Assessment" /></h2>
        <div className="space-y-1 max-w-xs">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Review Cycle *" /></label>
          <Input
            value={formData.cycleLabel}
            onChange={(e) => setFormData({ ...formData, cycleLabel: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Key Goals & Responsibilities *" /></label>
          <Textarea
            rows={2}
            required
            value={formData.goalsSummary}
            onChange={(e) => setFormData({ ...formData, goalsSummary: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Self-Evaluation & Milestones *" /></label>
          <Textarea
            rows={3}
            required
            value={formData.selfAssessment}
            onChange={(e) => setFormData({ ...formData, selfAssessment: e.target.value })}
          />
        </div>
        <Button type="submit" disabled={submitting} className="bg-[#004e7c] text-white font-bold rounded-xl">
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Self-Assessment" />}
        </Button>
      </form>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Award className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No performance review cycles recorded yet." /></p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const draft = gradeMap[rev._id] || { rating: 4, feedback: '' };
            return (
              <div key={rev._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-bold uppercase text-[#0066a1] mr-2">
                      {rev.cycleLabel}
                    </span>
                    <span className="font-bold text-slate-900">{rev.employeeName}</span>
                  </div>
                  <span className="rounded-full bg-slate-100 text-slate-800 px-3 py-0.5 text-xs font-bold uppercase">
                    <TranslatedText text={rev.status.replace('_', ' ')} />
                  </span>
                </div>
                <div className="text-sm space-y-2 text-slate-700">
                  <p><strong><TranslatedText text="Goals:" /></strong> {rev.goalsSummary}</p>
                  <p><strong><TranslatedText text="Self-Assessment:" /></strong> {rev.selfAssessment}</p>
                </div>

                {rev.status === 'reviewed' ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm space-y-1">
                    <div className="flex items-center justify-between font-bold text-emerald-900">
                      <span><TranslatedText text="Evaluated by" /> {rev.reviewerName}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-500" /> {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-emerald-950">{rev.managerFeedback}</p>
                  </div>
                ) : canGrade ? (
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 space-y-3">
                    <p className="text-xs font-bold uppercase text-amber-900"><TranslatedText text="Manager / HR Evaluation" /></p>
                    <div className="flex flex-wrap gap-3">
                      <select
                        value={draft.rating}
                        onChange={(e) =>
                          setGradeMap({
                            ...gradeMap,
                            [rev._id]: { ...draft, rating: Number(e.target.value) },
                          })
                        }
                        className="h-10 rounded-xl border border-amber-300 px-3 text-sm bg-white"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {tr('Rating:')} {n}/5
                          </option>
                        ))}
                      </select>
                      <Input
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeMap({
                            ...gradeMap,
                            [rev._id]: { ...draft, feedback: e.target.value },
                          })
                        }
                        placeholder={tr('Manager constructive review...')}
                        className="flex-1 min-w-[200px] bg-white"
                      />
                      <Button size="sm" onClick={() => handleGrade(rev._id)} className="bg-[#004e7c] text-white rounded-xl">
                        <TranslatedText text="Save Review" />
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
