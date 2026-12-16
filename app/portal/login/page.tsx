'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import PortalAuthFrame from '@/components/portal/PortalAuthFrame';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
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
        body: JSON.stringify({ email, password, portalContext: 'customer' }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Login failed');
      }
      toast({ title: 'Welcome back', description: `Signed in as ${json.user.name}` });
      router.push('/portal');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthFrame
      portalLabel="Customer Self-Service Portal"
      title="Traveler Sign In"
      subtitle="Manage bookings, saved holiday packages, invoices, and travel documents."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-bold uppercase text-slate-600">
            Email Address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-bold uppercase text-slate-600">
              Password
            </label>
            <Link
              href="/portal/forgot-password"
              className="text-xs font-semibold text-[#0066a1] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <Input
            id="password"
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
          Sign In to Customer Portal
        </Button>
      </form>

      <div className="pt-4 border-t border-slate-100 text-center space-y-2 text-xs text-slate-600">
        <p>
          New traveler with KonkanArabia?{' '}
          <Link href="/portal/register" className="font-bold text-[#0066a1] hover:underline">
            Create Free Account
          </Link>
        </p>
        <p className="text-slate-400">
          Are you staff or a trade partner?{' '}
          <Link href="/employee/login" className="text-[#004e7c] hover:underline font-medium">
            Employee Login
          </Link>{' '}
          •{' '}
          <Link href="/partner/login" className="text-[#004e7c] hover:underline font-medium">
            Partner Login
          </Link>
        </p>
      </div>
    </PortalAuthFrame>
  );
}
