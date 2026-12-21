'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import PortalAuthFrame from '@/components/portal/PortalAuthFrame';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function EmployeeLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const tr = useTranslate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/portal/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, portalContext: 'employee' }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Login failed');
      }
      toast({ title: tr('Employee Portal Unlocked'), description: `${json.user.name} (${json.user.role})` });
      router.push('/employee');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || tr('Unable to sign in'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthFrame
      portalLabel="Internal Employee Portal"
      title="Staff & HR Sign In"
      subtitle="Access attendance, leave management, payslips, department tasks, and company announcements."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="emp-email" className="text-xs font-bold uppercase text-slate-600">
            <TranslatedText text="Corporate / Staff Email" />
          </label>
          <Input
            id="emp-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@konkanarabiahospitalitygroup.com"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="emp-password" className="text-xs font-bold uppercase text-slate-600">
              <TranslatedText text="Password" />
            </label>
            <Link
              href="/portal/forgot-password"
              className="text-xs font-semibold text-[#0066a1] hover:underline"
            >
              <TranslatedText text="Reset Password" />
            </Link>
          </div>
          <Input
            id="emp-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-11 rounded-xl"
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold h-11 rounded-xl"
        >
          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LogIn className="h-4 w-4 mr-2" />}
          <TranslatedText text="Sign In to Workspace" />
        </Button>
      </form>

      <p className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
        <TranslatedText text="Staff accounts are provisioned by KonkanArabia HR / Administration via the Admin Portal." />
      </p>
    </PortalAuthFrame>
  );
}
