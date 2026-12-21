'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import PortalAuthFrame from '@/components/portal/PortalAuthFrame';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

function ResetPasswordInner() {
  const tr = useTranslate();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/portal/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not reset password');
      }
      setDone(true);
    } catch (err: any) {
      setError(err?.message || tr('Reset failed'));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
        <h2 className="font-bold text-slate-900"><TranslatedText text="Password Updated" /></h2>
        <p className="text-xs text-slate-600"><TranslatedText text="All prior active sessions have been signed out for safety." /></p>
        <Link href="/portal/login">
          <Button className="bg-[#004e7c] text-white font-bold rounded-xl w-full mt-2">
            <TranslatedText text="Sign In With New Password" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {!initialToken && (
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Reset Token" /></label>
          <Input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            placeholder={tr('Paste reset token')}
            className="h-11 rounded-xl font-mono text-xs"
          />
        </div>
      )}
      <div className="space-y-1">
        <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="New Password" /></label>
        <Input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={tr('Min 8 chars, letters & numbers')}
          className="h-11 rounded-xl"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Confirm New Password" /></label>
        <Input
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="h-11 rounded-xl"
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full bg-[#004e7c] text-white font-bold h-11 rounded-xl">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TranslatedText text="Update Password" />}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <PortalAuthFrame
      portalLabel="Account Recovery"
      title="Set New Password"
      subtitle="Choose a strong password for your KonkanArabia account."
    >
      <Suspense fallback={<div className="text-center text-sm text-slate-500"><TranslatedText text="Loading reset form..." /></div>}>
        <ResetPasswordInner />
      </Suspense>
    </PortalAuthFrame>
  );
}
