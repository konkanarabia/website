'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface LeaveRecord {
  _id: string;
  userId: string;
  employeeName: string;
  department?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: string;
  reviewedByName?: string;
}

export default function EmployeeLeavesClient({
  myLeavesInitial,
  approvalQueueInitial,
  canApprove,
}: {
  myLeavesInitial: LeaveRecord[];
  approvalQueueInitial: LeaveRecord[];
  canApprove: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [myLeaves, setMyLeaves] = useState<LeaveRecord[]>(myLeavesInitial);
  const [queue, setQueue] = useState<LeaveRecord[]>(approvalQueueInitial);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: 'Casual',
    startDate: '',
    endDate: '',
    daysCount: 1,
    reason: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/employee/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Leave application failed');
      }
      setMyLeaves((prev) => [json.leave, ...prev]);
      setFormData({ leaveType: 'Casual', startDate: '', endDate: '', daysCount: 1, reason: '' });
      toast({ title: tr('Leave Request Submitted') });
    } catch (err: any) {
      toast({ title: tr('Submission Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id: string, status: 'approved' | 'rejected' | 'cancelled') => {
    const res = await fetch(`/api/employee/leaves/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast({ title: tr('Action Blocked'), description: json.error, variant: 'destructive' });
      return;
    }

    if (status === 'cancelled') {
      setMyLeaves((prev) => prev.map((l) => (l._id === id ? json.leave : l)));
    } else {
      setQueue((prev) => prev.filter((l) => l._id !== id));
    }
    toast({ title: `${tr('Leave')} ${tr(status)}` });
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text="Apply for Leave" /></h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Type" /></label>
            <select
              value={formData.leaveType}
              onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="Casual">{tr('Casual Leave')}</option>
              <option value="Sick">{tr('Sick Leave')}</option>
              <option value="Earned">{tr('Earned Leave')}</option>
              <option value="Comp-Off">{tr('Comp-Off')}</option>
              <option value="Unpaid">{tr('Unpaid')}</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Start Date *" /></label>
            <Input
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="End Date *" /></label>
            <Input
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Days Count *" /></label>
            <Input
              type="number"
              step={0.5}
              min={0.5}
              max={90}
              value={formData.daysCount}
              onChange={(e) => setFormData({ ...formData, daysCount: Number(e.target.value) || 1 })}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Reason *" /></label>
          <Textarea
            rows={2}
            required
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="rounded-xl"
          />
        </div>
        <Button type="submit" disabled={submitting} className="bg-[#004e7c] text-white font-bold rounded-xl px-6 h-11">
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Submit Leave Application" />}
        </Button>
      </form>

      {canApprove && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-soft p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-slate-900">
              <TranslatedText text="Pending Leave Approvals" /> ({queue.length}) — <TranslatedText text="Manager / HR Queue" />
            </h2>
          </div>
          {queue.length === 0 ? (
            <p className="text-sm text-slate-500"><TranslatedText text="All staff leave requests have been reviewed." /></p>
          ) : (
            <div className="space-y-3">
              {queue.map((req) => (
                <div key={req._id} className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-slate-900">
                      {req.employeeName} <span className="text-xs font-normal text-slate-500">({req.department || tr('Staff')})</span>
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      <strong><TranslatedText text={req.leaveType} /></strong> • {req.startDate} → {req.endDate} ({req.daysCount}d) — {req.reason}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleDecision(req._id, 'approved')} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl">
                      <CheckCircle2 className="h-4 w-4 mr-1" /> <TranslatedText text="Approve" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDecision(req._id, 'rejected')} className="rounded-xl">
                      <XCircle className="h-4 w-4 mr-1" /> <TranslatedText text="Reject" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text="My Leave History" /></h2>
        {myLeaves.length === 0 ? (
          <p className="text-sm text-slate-500"><TranslatedText text="No leave requests applied yet." /></p>
        ) : (
          <div className="space-y-3">
            {myLeaves.map((l) => (
              <div key={l._id} className="rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-bold text-slate-900 mr-2"><TranslatedText text={l.leaveType} /> <TranslatedText text="Leave" /> ({l.daysCount}d)</span>
                  <span className="text-slate-600">{l.startDate} → {l.endDate}</span>
                  <p className="text-xs text-slate-500 mt-0.5">{l.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 text-slate-800 px-3 py-0.5 text-xs font-bold uppercase">
                    <TranslatedText text={l.status} />
                  </span>
                  {l.status === 'pending' && (
                    <Button size="sm" variant="ghost" onClick={() => handleDecision(l._id, 'cancelled')} className="text-xs text-red-600">
                      <TranslatedText text="Cancel" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
