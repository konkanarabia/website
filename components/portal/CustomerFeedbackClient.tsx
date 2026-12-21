'use client';

import { useState } from 'react';
import { Loader2, Star } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface FeedbackRecord {
  _id: string;
  serviceDivision: string;
  rating: number;
  feedback: string;
  status: string;
  createdAt: string;
}

export default function CustomerFeedbackClient({
  initialItems,
}: {
  initialItems: FeedbackRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [items, setItems] = useState<FeedbackRecord[]>(initialItems);
  const [serviceDivision, setServiceDivision] = useState('Holiday Packages');
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/portal/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceDivision, rating, feedback }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not submit feedback');
      }
      setItems((prev) => [json.item, ...prev]);
      setFeedback('');
      toast({ title: tr('Thank you for your feedback') });
    } catch (err: any) {
      toast({
        title: tr('Submission Failed'),
        description: err?.message || tr('Error posting feedback'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text="Share Service Feedback" /></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Division Experienced" /></label>
            <select
              value={serviceDivision}
              onChange={(e) => setServiceDivision(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="Holiday Packages">{tr('Holiday Packages')}</option>
              <option value="PedneCar Goa Transport">{tr('PedneCar Goa Transport')}</option>
              <option value="Hotels & Resorts">{tr('Hotels & Resorts')}</option>
              <option value="Visa Assistance">{tr('Visa Assistance')}</option>
              <option value="Food & Restaurants">{tr('Food & Restaurants')}</option>
              <option value="Event Management">{tr('Event Management')}</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Overall Rating (1–5)" /></label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} {tr(r > 1 ? 'Stars' : 'Star')}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Your Experience *" /></label>
          <Textarea
            rows={4}
            required
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={tr('Tell us what went well or where we can enhance your next trip...')}
            className="rounded-xl"
          />
        </div>
        <Button type="submit" disabled={submitting} className="bg-[#004e7c] text-white font-bold rounded-xl px-6 h-11">
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Feedback" />}
        </Button>
      </form>

      {items.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-800"><TranslatedText text="Your Previous Submissions" /></h3>
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#004e7c]"><TranslatedText text={item.serviceDivision} /></span>
                <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                  <Star className="h-3.5 w-3.5 fill-amber-400" /> {item.rating}/5
                </span>
              </div>
              <p className="text-sm text-slate-700">{item.feedback}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
