'use client';

import { useState } from 'react';
import { LifeBuoy, Loader2, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface TicketRecord {
  _id: string;
  ticketRef: string;
  category: string;
  subject: string;
  status: string;
  priority: string;
  replies: { senderRole: string; senderName: string; message: string; createdAt: string }[];
}

export default function CustomerTicketsClient({
  initialTickets,
}: {
  initialTickets: TicketRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [tickets, setTickets] = useState<TicketRecord[]>(initialTickets);
  const [creating, setCreating] = useState(false);
  const [replyTextById, setReplyTextById] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    category: 'booking',
    subject: '',
    priority: 'normal',
    message: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/portal/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not create ticket');
      }
      setTickets((prev) => [json.ticket, ...prev]);
      setFormData({ category: 'booking', subject: '', priority: 'normal', message: '' });
      toast({ title: tr('Support Ticket Opened'), description: json.ticket.ticketRef });
    } catch (err: any) {
      toast({
        title: tr('Ticket Failed'),
        description: err?.message || tr('Unable to submit ticket'),
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async (id: string) => {
    const msg = (replyTextById[id] || '').trim();
    if (msg.length < 3) return;
    const res = await fetch(`/api/portal/tickets/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setTickets((prev) => prev.map((t) => (t._id === id ? json.ticket : t)));
      setReplyTextById((prev) => ({ ...prev, [id]: '' }));
      toast({ title: tr('Reply posted') });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text="Open a New Support Ticket" /></h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Category" /></label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="booking">{tr('Booking Change')}</option>
              <option value="payment">{tr('Payment & Invoice')}</option>
              <option value="visa">{tr('Visa Assistance')}</option>
              <option value="transport">{tr('PedneCar Transport')}</option>
              <option value="general">{tr('General Query')}</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Priority" /></label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="normal">{tr('Normal')}</option>
              <option value="high">{tr('High (Urgent Departure)')}</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Subject *" /></label>
            <Input
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
              placeholder={tr('Brief summary of help needed')}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Details *" /></label>
          <Textarea
            rows={3}
            required
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder={tr('Share booking reference ID, dates, or billing specifics...')}
            className="rounded-xl"
          />
        </div>
        <Button type="submit" disabled={creating} className="bg-[#004e7c] text-white font-bold rounded-xl px-6 h-11">
          {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Support Ticket" />}
        </Button>
      </form>

      {tickets.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <LifeBuoy className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No support tickets logged." /></p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#004e7c] mr-2">{t.ticketRef}</span>
                  <span className="font-bold text-slate-900">{t.subject}</span>
                </div>
                <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-3 py-0.5 text-xs font-bold uppercase">
                  <TranslatedText text={t.status.replace('_', ' ')} />
                </span>
              </div>
              <div className="space-y-2.5">
                {t.replies.map((r, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-3.5 text-sm ${
                      r.senderRole === 'customer' ? 'bg-slate-50 border border-slate-200/70' : 'bg-sky-50 border border-sky-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-700 mb-1">
                      {r.senderName} (<TranslatedText text={r.senderRole} />)
                    </p>
                    <p className="text-slate-700">{r.message}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={replyTextById[t._id] || ''}
                  onChange={(e) => setReplyTextById({ ...replyTextById, [t._id]: e.target.value })}
                  placeholder={tr('Write a follow-up reply...')}
                  className="h-10 rounded-xl"
                />
                <Button type="button" size="sm" onClick={() => handleReply(t._id)} className="bg-[#004e7c] text-white rounded-xl px-4">
                  <Send className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="Send" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
