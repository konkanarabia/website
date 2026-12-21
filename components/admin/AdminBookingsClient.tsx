'use client';

import { useState } from 'react';
import { FileText, Receipt } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  updateBookingFinanceAdmin,
  createInvoiceForBookingAdmin,
} from '@/app/actions/admin-hub';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function AdminBookingsClient({
  initialBookings,
  initialInvoices,
}: {
  initialBookings: any[];
  initialInvoices: any[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [bookings, setBookings] = useState(initialBookings);
  const [invoices] = useState(initialInvoices);
  const [edits, setEdits] = useState<Record<string, any>>({});

  const getDraft = (b: any) =>
    edits[b._id] || {
      status: b.status,
      paymentStatus: b.paymentStatus,
      totalAmountINR: b.totalAmountINR || 0,
      paidAmountINR: b.paidAmountINR || 0,
    };

  const handleSaveBooking = async (b: any) => {
    const draft = getDraft(b);
    const res = await updateBookingFinanceAdmin({
      bookingId: b._id,
      ...draft,
    });
    if (res.success) {
      setBookings((prev) =>
        prev.map((item) => (item._id === b._id ? { ...item, ...draft } : item)),
      );
      toast({ title: tr('Booking & Payment Updated'), description: b.bookingRef });
    }
  };

  const handleGenerateInvoice = async (bookingId: string) => {
    const res = await createInvoiceForBookingAdmin(bookingId);
    if (res.success) {
      toast({ title: tr('Invoice Issued'), description: res.invoiceNumber });
    } else {
      toast({ title: tr('Failed'), description: res.error, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="Bookings, Payments, Invoices & Refunds" />
        </h1>
        <p className="text-sm text-gray-500">
          <TranslatedText text="Manage customer trip bookings, record advance/full payments, issue invoices, and track refunds." />
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900"><TranslatedText text="Customer Bookings" /> ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
            <TranslatedText text="No customer portal bookings logged yet." />
          </div>
        ) : (
          bookings.map((b) => {
            const d = getDraft(b);
            return (
              <div key={b._id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-700 mr-2">{b.bookingRef}</span>
                    <span className="font-bold text-gray-900">{b.itemTitle}</span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      <TranslatedText text="Customer:" /> {b.customerName} ({b.customerEmail}) • <TranslatedText text="Start:" /> {b.startDate} • <TranslatedText text="Guests:" /> {b.travelers}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleGenerateInvoice(b._id)}>
                    <Receipt className="h-3.5 w-3.5 mr-1.5" />
                    <TranslatedText text="Issue Invoice" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-gray-500"><TranslatedText text="Booking Status" /></label>
                    <select
                      value={d.status}
                      onChange={(e) => setEdits({ ...edits, [b._id]: { ...d, status: e.target.value } })}
                      className="w-full h-9 rounded-lg border border-gray-300 px-2 text-xs bg-white"
                    >
                      <option value="requested">{tr('Requested')}</option>
                      <option value="quoted">{tr('Quoted')}</option>
                      <option value="confirmed">{tr('Confirmed')}</option>
                      <option value="completed">{tr('Completed')}</option>
                      <option value="cancellation_requested">{tr('Cancel Requested')}</option>
                      <option value="cancelled">{tr('Cancelled')}</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-gray-500"><TranslatedText text="Payment / Refund" /></label>
                    <select
                      value={d.paymentStatus}
                      onChange={(e) => setEdits({ ...edits, [b._id]: { ...d, paymentStatus: e.target.value } })}
                      className="w-full h-9 rounded-lg border border-gray-300 px-2 text-xs bg-white"
                    >
                      <option value="unpaid">{tr('Unpaid')}</option>
                      <option value="partial">{tr('Partial Advance')}</option>
                      <option value="paid">{tr('Paid in Full')}</option>
                      <option value="refund_pending">{tr('Refund Pending')}</option>
                      <option value="refunded">{tr('Refunded')}</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-gray-500"><TranslatedText text="Quote (INR)" /></label>
                    <Input
                      type="number"
                      className="h-9"
                      value={d.totalAmountINR}
                      onChange={(e) => setEdits({ ...edits, [b._id]: { ...d, totalAmountINR: Number(e.target.value) } })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-gray-500"><TranslatedText text="Paid (INR)" /></label>
                    <Input
                      type="number"
                      className="h-9"
                      value={d.paidAmountINR}
                      onChange={(e) => setEdits({ ...edits, [b._id]: { ...d, paidAmountINR: Number(e.target.value) } })}
                    />
                  </div>
                  <Button size="sm" onClick={() => handleSaveBooking(b)} className="h-9">
                    <TranslatedText text="Save Update" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <TranslatedText text="Issued Invoices Ledger" /> ({invoices.length})
        </h2>
        <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase text-gray-500">
                <th className="py-3 px-4"><TranslatedText text="Invoice #" /></th>
                <th className="py-3 px-4"><TranslatedText text="Customer" /></th>
                <th className="py-3 px-4"><TranslatedText text="Description" /></th>
                <th className="py-3 px-4"><TranslatedText text="Total (INR)" /></th>
                <th className="py-3 px-4"><TranslatedText text="Paid (INR)" /></th>
                <th className="py-3 px-4"><TranslatedText text="Status" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-gray-400">
                    <TranslatedText text="No invoices issued yet." />
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4">{inv.customerName}</td>
                    <td className="py-3 px-4 text-gray-600">{inv.description}</td>
                    <td className="py-3 px-4 font-bold">₹{Number(inv.totalINR || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4">₹{Number(inv.paidINR || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 uppercase text-xs font-bold"><TranslatedText text={String(inv.status).replace('_', ' ')} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
