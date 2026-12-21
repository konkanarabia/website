'use client';

import React, { useState } from 'react';
import { Sparkles, Mail, Loader2, Send, ShieldAlert, ShieldCheck } from 'lucide-react';
import { updateEnquiryStatus, auditEnquirySpam } from '@/app/actions/enquiries';
import { draftEnquiryReply } from '@/app/actions/gemini';
import { sendAdminLeadEmail } from '@/app/actions/admin-email';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function EnquiryRow({ enq }: { enq: any }) {
  const tr = useTranslate();
  const [loading, setLoading] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [markContacted, setMarkContacted] = useState(true);

  const defaultSubject = `Re: Your ${enq.destination || enq.travelType || 'enquiry'} — KonkanArabia`;

  const openEmailDialog = () => {
    setSubject(defaultSubject);
    setBody('');
    setMarkContacted(true);
    setDialogOpen(true);
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setLoading(true);
    const res = await updateEnquiryStatus(enq._id, newStatus);
    if (res.success) {
      toast.success(tr('Status updated'));
    } else {
      toast.error(tr('Failed to update status'));
    }
    setLoading(false);
  };

  const handleAiSpamAudit = async () => {
    setAuditing(true);
    toast.info(tr('AI Spam Agent is analyzing this lead...'));
    const res = await auditEnquirySpam(enq._id);
    setAuditing(false);
    if (res.success && res.analysis) {
      if (res.analysis.isSpam) {
        toast.warning(`${tr('Flagged as Spam')} (${res.analysis.category}): ${res.analysis.reason}`);
      } else {
        toast.success(`${tr('Verified Clean')}: ${res.analysis.reason}`);
      }
    } else {
      toast.error(tr('Spam audit failed'));
    }
  };

  const loadAiDraftIntoBody = async () => {
    setDrafting(true);
    const res = await draftEnquiryReply(enq);
    setDrafting(false);
    if (res.success && res.text) {
      setBody(res.text);
      toast.success(tr('Draft ready — review and send'));
    } else {
      toast.error(tr('Could not generate draft'));
    }
  };

  const openEmailDialogWithAi = async () => {
    setSubject(defaultSubject);
    setBody('');
    setMarkContacted(true);
    setDialogOpen(true);
    await loadAiDraftIntoBody();
  };

  const handleSendResend = async () => {
    if (!subject.trim() || !body.trim()) {
      toast.error(tr('Add a subject and message before sending'));
      return;
    }
    setSending(true);
    const res = await sendAdminLeadEmail({
      to: enq.email,
      subject: subject.trim(),
      body: body.trim(),
      enquiryId: enq._id,
      markContacted,
    });
    setSending(false);
    if (res.success) {
      toast.success(tr('Email sent with Resend'));
      setDialogOpen(false);
    } else {
      toast.error(res.error || tr('Send failed'));
    }
  };

  const handleMailtoDraft = async () => {
    setDrafting(true);
    const res = await draftEnquiryReply(enq);
    setDrafting(false);
    if (res.success && res.text) {
      const sub = encodeURIComponent(defaultSubject);
      const b = encodeURIComponent(res.text);
      window.location.href = `mailto:${enq.email}?subject=${sub}&body=${b}`;
    } else {
      toast.error(tr('Failed to generate draft'));
    }
  };

  return (
    <>
      <tr className={`transition-colors group ${enq.isSpam || enq.status === 'Spam' ? 'bg-red-50/30 hover:bg-red-50/50' : 'hover:bg-blue-50/20'}`}>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">{enq.name || enq.fname || <TranslatedText text="Enquiry Lead" />}</span>
            {(enq.isSpam || enq.status === 'Spam') && (
              <span 
                title={enq.spamReason || tr('Flagged by AI Spam Agent')} 
                className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200"
              >
                <ShieldAlert className="w-3 h-3 text-red-600" />
                <TranslatedText text="Spam" /> {enq.spamScore ? `(${Math.round(enq.spamScore * 100)}%)` : ''}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">{enq.email}</div>
          {enq.phone && <div className="text-[10px] text-gray-400">{enq.phone}</div>}
          {enq.spamReason && (
            <div className="text-[10px] text-red-600 italic mt-0.5 max-w-xs truncate" title={enq.spamReason}>
              <TranslatedText text="Reason:" /> {enq.spamReason}
            </div>
          )}
        </td>
        <td className="px-6 py-4">
          <div className="text-sm font-medium text-gray-700">
            {enq.destination || (enq.travelType ? enq.travelType : <TranslatedText text="General Inquiry" />)}
          </div>
          {enq.travelType && enq.destination && (
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
              {enq.travelType}
            </span>
          )}
        </td>
        <td className="px-6 py-4">
          <select
            value={enq.status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            disabled={loading}
            className={`text-xs font-bold px-2 py-1 rounded border-none appearance-none cursor-pointer outline-none ${
              enq.status === 'New'
                ? 'text-green-600 bg-green-50'
                : enq.status === 'Contacted'
                  ? 'text-blue-600 bg-blue-50'
                  : enq.status === 'Booked'
                    ? 'text-emerald-700 bg-emerald-50'
                    : enq.status === 'Spam'
                      ? 'text-red-700 bg-red-100 font-black'
                      : 'text-gray-600 bg-gray-100'
            }`}
          >
            <option value="New">{tr('New')}</option>
            <option value="Contacted">{tr('Contacted')}</option>
            <option value="Booked">{tr('Booked')}</option>
            <option value="Cancelled">{tr('Cancelled')}</option>
            <option value="Spam">{tr('Spam')}</option>
          </select>
        </td>
        <td className="px-6 py-4 text-right">
          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleAiSpamAudit}
              disabled={auditing}
              title={tr('Audit with AI Spam Agent')}
              className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors"
            >
              {auditing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={openEmailDialog}
              title={tr('Send email (Resend)')}
              className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={openEmailDialogWithAi}
              disabled={drafting || sending}
              title={tr('Reply with Resend (AI draft)')}
              className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
            >
              {drafting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleMailtoDraft}
              disabled={drafting}
              title={tr('Open mail app with AI draft')}
              className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {new Date(enq.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </td>
      </tr>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg sm:max-w-xl">
          <DialogHeader>
            <DialogTitle><TranslatedText text="Email" /> {enq.name}</DialogTitle>
            <DialogDescription>
              <TranslatedText text="Sends from your Resend domain" /> (<span className="font-mono text-xs">EMAIL_FROM</span>) →{' '}
              <span className="font-medium text-foreground">{enq.email}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor={`sub-${enq._id}`}><TranslatedText text="Subject" /></Label>
              <Input
                id={`sub-${enq._id}`}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={tr('Subject line')}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`body-${enq._id}`}><TranslatedText text="Message" /></Label>
                <Button type="button" variant="outline" size="sm" onClick={loadAiDraftIntoBody} disabled={drafting}>
                  {drafting ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  <TranslatedText text="Insert AI draft" />
                </Button>
              </div>
              <Textarea
                id={`body-${enq._id}`}
                rows={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={tr('Write your reply...')}
                className="resize-y min-h-[180px]"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={markContacted}
                onChange={(e) => setMarkContacted(e.target.checked)}
                className="rounded border-gray-300"
              />
              <TranslatedText text="Mark enquiry as Contacted after send" />
            </label>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              <TranslatedText text="Cancel" />
            </Button>
            <Button type="button" onClick={handleSendResend} disabled={sending} className="bg-emerald-600 hover:bg-emerald-700">
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  <TranslatedText text="Send with Resend" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
