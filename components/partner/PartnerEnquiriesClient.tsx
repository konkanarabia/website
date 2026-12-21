'use client';

import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface PartnerEnquiryItem {
  _id: string;
  enquiryRef: string;
  customerName: string;
  customerContact: string;
  serviceTitle: string;
  requestedDate: string;
  unitsOrGuests: number;
  notes?: string;
  partnerResponse?: string;
  status: string;
}

export default function PartnerEnquiriesClient({
  initialEnquiries,
}: {
  initialEnquiries: PartnerEnquiryItem[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [items, setItems] = useState<PartnerEnquiryItem[]>(initialEnquiries);
  const [responseMap, setResponseMap] = useState<Record<string, string>>({});

  const updateEnquiry = async (id: string, status: string) => {
    const res = await fetch(`/api/partner/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        ...(responseMap[id] ? { partnerResponse: responseMap[id] } : {}),
      }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setItems((prev) => prev.map((e) => (e._id === id ? json.enquiry : e)));
      toast({ title: `${tr('Enquiry marked')} ${tr(status)}` });
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-2 text-slate-500">
        <Inbox className="h-10 w-10 text-slate-300 mx-auto" />
        <p className="font-semibold text-slate-700"><TranslatedText text="No enquiries routed to your account yet." /></p>
        <p className="text-xs"><TranslatedText text="Bookings and customer enquiries assigned by KonkanArabia Operations appear here for confirmation." /></p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="font-mono text-xs font-bold text-[#004e7c] mr-2">{item.enquiryRef}</span>
              <span className="font-bold text-slate-900">{item.serviceTitle}</span>
              <p className="text-xs text-slate-500 mt-0.5">
                <TranslatedText text="Guest:" /> {item.customerName} ({item.customerContact}) • <TranslatedText text="Date:" /> {item.requestedDate} • <TranslatedText text="Count:" /> {item.unitsOrGuests}
              </p>
            </div>
            <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-3 py-0.5 text-xs font-bold uppercase">
              <TranslatedText text={item.status} />
            </span>
          </div>
          {item.notes && <p className="text-sm text-slate-600">{item.notes}</p>}
          <div className="flex flex-wrap gap-2 items-center">
            <Input
              value={responseMap[item._id] ?? item.partnerResponse ?? ''}
              onChange={(e) => setResponseMap({ ...responseMap, [item._id]: e.target.value })}
              placeholder={tr('Quote / availability notes...')}
              className="flex-1 min-w-[200px]"
            />
            {(['quoted', 'confirmed', 'completed', 'declined'] as const).map((st) => (
              <Button
                key={st}
                size="sm"
                variant={item.status === st ? 'default' : 'outline'}
                onClick={() => updateEnquiry(item._id, st)}
                className="rounded-xl capitalize"
              >
                <TranslatedText text={st} />
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
