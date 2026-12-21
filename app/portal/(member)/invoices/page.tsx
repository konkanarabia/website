import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import Invoice from '@/lib/models/Invoice';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerInvoicesPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const invoices = await Invoice.find({ userId: user.id })
    .sort({ issuedAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Invoices & Payment Status" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Inspect itemized statements, tax breakdowns, paid amounts, and printable invoices." />
        </p>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-2 text-slate-500">
          <FileText className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700">
            <TranslatedText text="No invoices issued yet." />
          </p>
          <p className="text-xs">
            <TranslatedText text="Confirmed booking quotes and billing invoices issued by Admin will appear here for download." />
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((inv: any) => (
            <div key={String(inv._id)} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#004e7c]">{inv.invoiceNumber}</span>
                  <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 font-bold uppercase">
                    <TranslatedText text={String(inv.status).replace('_', ' ')} />
                  </span>
                </div>
                <h2 className="font-bold text-slate-900">{inv.description}</h2>
                <p className="text-xs text-slate-500">
                  <TranslatedText text="Total:" /> <strong>₹{Number(inv.totalINR || 0).toLocaleString('en-IN')}</strong> • <TranslatedText text="Paid:" /> <strong>₹{Number(inv.paidINR || 0).toLocaleString('en-IN')}</strong>
                </p>
              </div>
              <Link href={`/portal/invoices/${String(inv._id)}`}>
                <Button size="sm" className="bg-[#004e7c] text-white font-bold rounded-xl">
                  <TranslatedText text="View / Download Invoice" /> <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
