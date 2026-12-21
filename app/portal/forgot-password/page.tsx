'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, MailCheck } from 'lucide-react';
import PortalAuthFrame from '@/components/portal/PortalAuthFrame';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function ForgotPasswordPage() {
  const tr = useTranslate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/portal/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      setSentMessage(
        json.message || tr('If an account matches that email, reset instructions were sent.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthFrame
      portalLabel="Account Recovery"
      title="Forgot Password"
      subtitle="Enter your registered portal email address to receive a time-limited reset link."
    >
      {sentMessage ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-3">
          <MailCheck className="h-9 w-9 text-emerald-600 mx-auto" />
          <p className="text-sm text-emerald-900 font-medium">{sentMessage}</p>
          <Link href="/portal/login" className="inline-block text-xs font-bold text-[#004e7c] hover:underline">
            <TranslatedText text="Return to Sign In" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="text-xs font-bold uppercase text-slate-600">
              <TranslatedText text="Registered Email" />
            </label>
            <Input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-xl"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#004e7c] text-white font-bold h-11 rounded-xl"
          >
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Send Recovery Link" />}
          </Button>
          <p className="text-center text-xs text-slate-600 pt-2">
            <TranslatedText text="Remembered your password?" />{' '}
            <Link href="/portal/login" className="font-bold text-[#0066a1] hover:underline">
              <TranslatedText text="Back to Sign In" />
            </Link>
          </p>
        </form>
      )}
    </PortalAuthFrame>
  );
}
