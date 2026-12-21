'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, Compass, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { PhoneInput } from '@/components/ui/phone-input';
import { useToast } from '@/components/ui/use-toast';
import { travelEnquirySchema, formatZodErrors } from '@/lib/validations';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

const EXPERIENCE_TAGS = [
  'Beach & Coastal Resorts',
  'Water Sports & Scuba',
  'Heritage Forts & Temples',
  'Desert Safari & Dubai Tours',
  'Honeymoon Romantic Setup',
  'Scenic Europe Rail & Cities',
  'Private Chauffeur Transfers',
  'Authentic Culinary Experiences',
];

export default function CustomTourBuilder() {
  const { toast } = useToast();
  const tr = useTranslate();
  const [formLoadedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [selectedTags, setSelectedTags] = useState<string[]>(['Private Chauffeur Transfers']);
  const [hotelTier, setHotelTier] = useState('4-Star Boutique / Resort');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredContact: 'email',
    travelType: 'custom-tour',
    destination: '',
    departureDate: format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd'),
    returnDate: format(new Date(Date.now() + 12 * 86400000), 'yyyy-MM-dd'),
    travelers: 2,
    budgetMin: 25000,
    budgetMax: 250000,
    budgetCurrency: 'INR',
    message: '',
    website_hp: '',
    business_url: '',
  });

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const composedNotes = [
      `[Custom Tour Builder Request]`,
      `Hotel Tier: ${hotelTier}`,
      `Requested Experiences: ${selectedTags.join(', ') || 'Standard Sightseeing'}`,
      formData.message ? `Traveler Notes: ${formData.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const payload = {
      ...formData,
      message: composedNotes,
      _form_loaded_at: formLoadedAt,
    };

    const parsed = travelEnquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errMap = formatZodErrors(parsed.error);
      setErrors(errMap);
      toast({
        title: tr('Please verify itinerary details'),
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
        throw new Error(json.error || tr('Could not submit custom itinerary request.'));
      }
      setSubmitted(true);
      toast({
        title: tr('Custom tour request submitted'),
        description: tr('Our itinerary desk will prepare your tailored quotation shortly.'),
      });
    } catch (err: any) {
      toast({
        title: tr('Submission Failed'),
        description: err?.message || tr('Unable to submit custom itinerary.'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 sm:p-10 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h3 className="text-2xl font-serif font-bold text-slate-900">
          <TranslatedText text="Custom Itinerary Request Received" />
        </h3>
        <p className="text-slate-700 max-w-lg mx-auto text-sm sm:text-base">
          <TranslatedText text="Thank you," /> <strong>{formData.name}</strong>.{' '}
          <TranslatedText text="Our travel specialists have received your tailored route brief for" />{' '}
          <strong>{formData.destination}</strong> ({tr(hotelTier)}).
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSubmitted(false)}
          className="rounded-xl"
        >
          <TranslatedText text="Plan Another Itinerary" />
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="custom-tour-website-hp">Website</label>
        <input
          id="custom-tour-website-hp"
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_hp}
          onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
        />
        <label htmlFor="custom-tour-business-url">Business URL</label>
        <input
          id="custom-tour-business-url"
          type="text"
          name="business_url"
          tabIndex={-1}
          autoComplete="off"
          value={formData.business_url}
          onChange={(e) => setFormData({ ...formData, business_url: e.target.value })}
        />
      </div>

      {/* Step 1: Trip Parameters */}
      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
          <Compass className="h-5 w-5 text-[#0066a1]" />
          <TranslatedText text="1. Destination, Style & Travel Window" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-style" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Trip Style *" /></label>
            <select
              id="custom-tour-style"
              name="travelType"
              value={formData.travelType}
              onChange={(e) => setFormData({ ...formData, travelType: e.target.value })}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="custom-tour">{tr('Bespoke Custom Tour')}</option>
              <option value="honeymoon">{tr('Honeymoon Getaway')}</option>
              <option value="family-package">{tr('Family Holiday')}</option>
              <option value="group-tour">{tr('Group Departure')}</option>
              <option value="corporate-tour">{tr('Corporate Offsite / MICE')}</option>
              <option value="destination-wedding">{tr('Destination Wedding Group')}</option>
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="custom-tour-destination" className="text-xs font-bold uppercase text-slate-500">
              <TranslatedText text="Destination(s) / Route *" />
            </label>
            <Input
              id="custom-tour-destination"
              name="destination"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              placeholder={tr('e.g., Goa + Devbag, Dubai + Abu Dhabi, Kerala, Madrid & Paris...')}
              className="h-11 rounded-xl border-slate-200"
            />
            {errors.destination && <p className="text-xs font-semibold text-red-600">{errors.destination}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="custom-tour-departure" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Departure Date *" /></label>
            <Input
              id="custom-tour-departure"
              name="departureDate"
              type="date"
              value={formData.departureDate}
              onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
              className="h-11 rounded-xl border-slate-200"
            />
            {errors.departureDate && <p className="text-xs font-semibold text-red-600">{errors.departureDate}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-return" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Return Date *" /></label>
            <Input
              id="custom-tour-return"
              name="returnDate"
              type="date"
              value={formData.returnDate}
              onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
              className="h-11 rounded-xl border-slate-200"
            />
            {errors.returnDate && <p className="text-xs font-semibold text-red-600">{errors.returnDate}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-travelers" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Travelers *" /></label>
            <Input
              id="custom-tour-travelers"
              name="travelers"
              type="number"
              min={1}
              max={100}
              value={formData.travelers}
              onChange={(e) => setFormData({ ...formData, travelers: Number(e.target.value) || 1 })}
              className="h-11 rounded-xl border-slate-200"
            />
          </div>
        </div>
      </div>

      {/* Step 2: Stay Tier & Experience Picks */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h3 className="text-lg font-serif font-bold text-slate-900">
          <TranslatedText text="2. Accommodation Tier & Included Experiences" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-hotel-tier" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Preferred Stay Category" /></label>
            <select
              id="custom-tour-hotel-tier"
              name="hotelTier"
              value={hotelTier}
              onChange={(e) => setHotelTier(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="3-Star Comfortable Stay">{tr('3-Star Comfortable Stay')}</option>
              <option value="4-Star Boutique / Resort">{tr('4-Star Boutique / Coastal Resort')}</option>
              <option value="5-Star Luxury Collection">{tr('5-Star Luxury Hotels & Suites')}</option>
              <option value="KonkanArabia Managed Stays">{tr('KonkanArabia Coastal Resorts Priority')}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="custom-tour-currency" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Currency" /></label>
              <select
                id="custom-tour-currency"
                name="budgetCurrency"
                value={formData.budgetCurrency}
                onChange={(e) => setFormData({ ...formData, budgetCurrency: e.target.value })}
                className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="AED">AED (د.إ)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="custom-tour-budget" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Max Budget" /></label>
              <Input
                id="custom-tour-budget"
                name="budgetMax"
                type="number"
                min={5000}
                value={formData.budgetMax}
                onChange={(e) => setFormData({ ...formData, budgetMax: Number(e.target.value) || 50000 })}
                className="h-11 rounded-xl border-slate-200"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {EXPERIENCE_TAGS.map((tag) => {
            const selected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                  selected
                    ? 'bg-[#004e7c] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {selected ? '✓ ' : '+ '}
                <TranslatedText text={tag} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Contact Info */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h3 className="text-lg font-serif font-bold text-slate-900">
          <TranslatedText text="3. Traveler Contact Details" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-name" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Full Name *" /></label>
            <Input
              id="custom-tour-name"
              name="name"
              autoComplete="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={tr('Primary traveler name')}
              className="h-11 rounded-xl border-slate-200"
            />
            {errors.name && <p className="text-xs font-semibold text-red-600">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="custom-tour-email" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Email *" /></label>
            <Input
              id="custom-tour-email"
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
            <label htmlFor="custom-tour-phone" className="text-xs font-bold uppercase text-slate-500"><TranslatedText text="Phone *" /></label>
            <PhoneInput
              id="custom-tour-phone"
              name="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              error={Boolean(errors.phone)}
              className="min-h-[44px] rounded-xl border-slate-200"
            />
            {errors.phone && <p className="text-xs font-semibold text-red-600">{errors.phone}</p>}
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="custom-tour-notes" className="text-xs font-bold uppercase text-slate-500">
            <TranslatedText text="Special Requests, Visas, Airport Pickups or Dietary Notes" />
          </label>
          <Textarea
            id="custom-tour-notes"
            name="message"
            rows={3}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder={tr('Share flight origin city, child ages, visa help needed, or celebrations...')}
            className="rounded-xl border-slate-200"
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto bg-gradient-to-r from-[#D9411A] to-[#BF840E] hover:from-[#b93514] hover:to-[#9c6a0b] text-white font-bold px-8 h-12 rounded-xl shadow-md"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            <TranslatedText text="Sending Custom Request..." />
          </>
        ) : (
          <TranslatedText text="Request Custom Itinerary Quote" />
        )}
      </Button>
    </form>
  );
}
