'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, UserPlus } from 'lucide-react';
import PortalAuthFrame from '@/components/portal/PortalAuthFrame';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { portalRegisterSchema } from '@/lib/portal-validations';
import { formatZodErrors } from '@/lib/validations';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const tr = useTranslate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    country: 'India',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = portalRegisterSchema.safeParse(formData);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const res = await fetch('/api/portal/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        throw new Error(json.error || 'Registration failed');
      }

      toast({ title: tr('Account Created'), description: tr('Welcome to KonkanArabia Customer Portal.') });
      router.push('/portal');
      router.refresh();
    } catch (err: any) {
      setErrors({ form: err?.message || tr('Unable to register right now.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthFrame
      portalLabel="Customer Self-Service Portal"
      title="Create Your Account"
      subtitle="Save itineraries, track bookings, store travel IDs securely, and access invoices."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {errors.form}
          </div>
        )}
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Full Name *" /></label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={tr('Your full name')}
            className="h-11 rounded-xl"
          />
          {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Email *" /></label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="you@example.com"
            className="h-11 rounded-xl"
          />
          {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Phone (Optional)" /></label>
          <PhoneInput
            id="reg-phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={Boolean(errors.phone)}
            className="min-h-[44px] rounded-xl"
          />
          {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="City" /></label>
            <Input
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder={tr('Mumbai / Dubai')}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Country" /></label>
            <Input
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Password *" /></label>
          <Input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={tr('Min 8 chars, letters & numbers')}
            className="h-11 rounded-xl"
          />
          {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase text-slate-600"><TranslatedText text="Confirm Password *" /></label>
          <Input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            placeholder={tr('Re-enter password')}
            className="h-11 rounded-xl"
          />
          {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword}</p>}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#D9411A] to-[#BF840E] text-white font-bold h-11 rounded-xl"
        >
          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <UserPlus className="h-4 w-4 mr-2" />}
          <TranslatedText text="Register & Open Portal" />
        </Button>
      </form>

      <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
        <TranslatedText text="Already have an account?" />{' '}
        <Link href="/portal/login" className="font-bold text-[#0066a1] hover:underline">
          <TranslatedText text="Sign In" />
        </Link>
      </div>
    </PortalAuthFrame>
  );
}
