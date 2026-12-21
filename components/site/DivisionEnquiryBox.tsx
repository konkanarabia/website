'use client';

import { useId, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { travelEnquirySchema, formatZodErrors } from '@/lib/validations';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface DivisionEnquiryBoxProps {
  title: string;
  subtitle: string;
  travelType: string;
  defaultDestination: string;
  destinationLabel?: string;
  destinationPlaceholder?: string;
  submitLabel?: string;
}

export default function DivisionEnquiryBox({
  title,
  subtitle,
  travelType,
  defaultDestination,
  destinationLabel = 'Location / Property / Outlet',
  destinationPlaceholder = 'Specify city, venue, or service requirement',
  submitLabel = 'Submit Enquiry',
}: DivisionEnquiryBoxProps) {
  const { toast } = useToast();
  const tr = useTranslate();
  const fieldPrefix = useId();
  const [formLoadedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredContact: 'email',
    travelType,
    destination: defaultDestination,
    departureDate: format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd'),
    returnDate: format(new Date(Date.now() + 10 * 86400000), 'yyyy-MM-dd'),
    travelers: 2,
    budgetMin: 10000,
    budgetMax: 200000,
    budgetCurrency: 'INR',
    message: '',
    website_hp: '',
    business_url: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formData, _form_loaded_at: formLoadedAt };
    const parsed = travelEnquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      setErrors(errMap);
      toast({
        title: tr('Please check required inputs'),
        description: Object.values(errMap)[0],
        variant: 'destructive',
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || tr('Could not submit enquiry'));
      }
      setSubmitted(true);
      toast({ title: tr('Request logged successfully') });
    } catch (err: any) {
      toast({
        title: tr('Submission Failed'),
        description: err?.message || tr('Unable to submit request.'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-3">
        <CheckCircle2 className="h-11 w-11 text-emerald-600 mx-auto" />
        <h3 className="text-xl font-serif font-bold text-slate-900">
          <TranslatedText text="Thank You," /> {formData.name}
        </h3>
        <p className="text-sm text-slate-700 max-w-md mx-auto">
          <TranslatedText text="Your submission has been received by KonkanArabia's operations desk. We will contact you shortly via" /> {formData.preferredContact}.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          <TranslatedText text="Send Another Request" />
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${fieldPrefix}-website-hp`}>Website</label>
        <input
          id={`${fieldPrefix}-website-hp`}
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_hp}
          onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
        />
        <label htmlFor={`${fieldPrefix}-business-url`}>Business URL</label>
        <input
          id={`${fieldPrefix}-business-url`}
          type="text"
          name="business_url"
          tabIndex={-1}
          autoComplete="off"
          value={formData.business_url}
          onChange={(e) => setFormData({ ...formData, business_url: e.target.value })}
        />
      </div>

      <div>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900"><TranslatedText text={title} /></h3>
        <p className="text-sm text-slate-600 mt-1"><TranslatedText text={subtitle} /></p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-name`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Full Name / Contact *" /></label>
          <Input
            id={`${fieldPrefix}-name`}
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={tr('Your full name')}
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.name && <p className="text-xs font-semibold text-red-600">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-email`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Email *" /></label>
          <Input
            id={`${fieldPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="name@example.com"
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.email && <p className="text-xs font-semibold text-red-600">{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-phone`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Phone *" /></label>
          <PhoneInput
            id={`${fieldPrefix}-phone`}
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={Boolean(errors.phone)}
            className="min-h-[44px] rounded-xl border-slate-200"
          />
          {errors.phone && <p className="text-xs font-semibold text-red-600">{errors.phone}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-destination`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text={destinationLabel} /> *</label>
          <Input
            id={`${fieldPrefix}-destination`}
            name="destination"
            value={formData.destination}
            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
            placeholder={tr(destinationPlaceholder)}
            className="h-11 rounded-xl border-slate-200"
          />
          {errors.destination && <p className="text-xs font-semibold text-red-600">{errors.destination}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-date`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Target Date *" /></label>
          <Input
            id={`${fieldPrefix}-date`}
            name="departureDate"
            type="date"
            value={formData.departureDate}
            onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
            className="h-11 rounded-xl border-slate-200"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${fieldPrefix}-travelers`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Party / Unit Count *" /></label>
          <Input
            id={`${fieldPrefix}-travelers`}
            name="travelers"
            type="number"
            min={1}
            max={500}
            value={formData.travelers}
            onChange={(e) => setFormData({ ...formData, travelers: Number(e.target.value) || 1 })}
            className="h-11 rounded-xl border-slate-200"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${fieldPrefix}-message`} className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Additional Requirements" /></label>
        <Textarea
          id={`${fieldPrefix}-message`}
          name="message"
          rows={3}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder={tr('Share room count, dietary preferences, vehicle types, or partnership brief...')}
          className="rounded-xl border-slate-200"
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold px-8 h-12 rounded-xl"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            <TranslatedText text="Submitting..." />
          </>
        ) : (
          <TranslatedText text={submitLabel} />
        )}
      </Button>
    </form>
  );
}
