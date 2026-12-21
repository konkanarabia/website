'use client';

import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Trash2, Loader2, Sparkles } from 'lucide-react';
import { bulkScanSpamEnquiries, purgeSpamEnquiries } from '@/app/actions/enquiries';
import { toast } from 'sonner';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function SpamTriageBar() {
  const tr = useTranslate();
  const [scanning, setScanning] = useState(false);
  const [purging, setPurging] = useState(false);

  const handleBulkScan = async () => {
    setScanning(true);
    toast.info(tr('AI Spam Agent is scanning recent inquiries...'));
    const res = await bulkScanSpamEnquiries(100);
    setScanning(false);
    if (res.success) {
      if (res.spamCount && res.spamCount > 0) {
        toast.warning(`${tr('AI Scan Complete:')} ${res.spamCount} / ${res.scannedCount}`);
      } else {
        toast.success(`${tr('AI Scan Complete: All clean')} (${res.scannedCount})`);
      }
    } else {
      toast.error(tr('AI Spam scan failed. Check Gemini API configuration.'));
    }
  };

  const handlePurgeSpam = async () => {
    if (!window.confirm(tr('Are you sure you want to delete all flagged spam enquiries?'))) {
      return;
    }
    setPurging(true);
    const res = await purgeSpamEnquiries();
    setPurging(false);
    if (res.success) {
      toast.success(`${tr('Purged spam enquiries')}: ${res.deletedCount || 0}`);
    } else {
      toast.error(tr('Failed to purge spam enquiries.'));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleBulkScan}
        disabled={scanning || purging}
        title={tr('Analyze recent leads with AI Spam Agent')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50"
      >
        {scanning ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
        )}
        <span><TranslatedText text="AI Spam Scan" /></span>
      </button>

      <button
        type="button"
        onClick={handlePurgeSpam}
        disabled={scanning || purging}
        title={tr('Delete all inquiries marked as spam')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
      >
        {purging ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5 text-red-600" />
        )}
        <span><TranslatedText text="Purge Spam" /></span>
      </button>
    </div>
  );
}
