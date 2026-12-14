import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import Invoice from '@/lib/models/Invoice';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import InvoicePrintButton from '@/components/portal/InvoicePrintButton';
import { COMPANY_INFO, OFFICE_LOCATIONS } from '@/lib/corporate-data';

export default async function CustomerInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireCustomerPortalUser();
  const { id } = await params;

  await dbConnect();
  const invoice: any = await Invoice.findOne({ _id: id, userId: user.id }).lean();
  if (!invoice) notFound();

  const hq = OFFICE_LOCATIONS[0];
  const balance = Math.max(0, Number(invoice.totalINR || 0) - Number(invoice.paidINR || 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/portal/invoices" className="inline-flex items-center text-sm font-bold text-[#004e7c] hover:underline">
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Invoices
        </Link>
        <InvoicePrintButton />
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-soft p-8 sm:p-10 space-y-8">
        <div className="flex flex-wrap justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-serif font-black text-[#004e7c]">
              {COMPANY_INFO.legalName}
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-md">{hq.address}</p>
            <p className="text-xs text-slate-500 mt-1">
              CIN: U55101PN2023PTC225460 • GSTIN: 27AAKCK6182G1Z7
            </p>
          </div>
          <div className="text-left sm:text-right space-y-1">
            <p className="text-xs font-bold uppercase text-amber-700">Tax / Proforma Invoice</p>
            <p className="text-xl font-mono font-bold text-slate-900">{invoice.invoiceNumber}</p>
            <p className="text-xs text-slate-500">
              Issued: {new Date(invoice.issuedAt).toLocaleDateString('en-IN')}
            </p>
            <span className="inline-block rounded-full bg-sky-50 text-[#004e7c] px-3 py-0.5 text-xs font-bold uppercase">
              Status: {String(invoice.status).replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">Billed To</p>
            <p className="font-bold text-slate-900 mt-1">{invoice.customerName}</p>
            <p className="text-slate-600">{invoice.customerEmail}</p>
          </div>
          {invoice.bookingRef && (
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase text-slate-400">Booking Reference</p>
              <p className="font-mono font-bold text-slate-900 mt-1">{invoice.bookingRef}</p>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Service Description</th>
                <th className="py-3 px-4 text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-4 px-4 font-medium text-slate-800">{invoice.description}</td>
                <td className="py-4 px-4 text-right font-mono">
                  ₹{Number(invoice.subtotalINR || 0).toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 text-slate-600">Applicable Taxes / GST</td>
                <td className="py-3 px-4 text-right font-mono">
                  ₹{Number(invoice.taxINR || 0).toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="border-b border-slate-200 font-bold text-slate-900">
                <td className="py-3 px-4">Total Billed Amount</td>
                <td className="py-3 px-4 text-right font-mono">
                  ₹{Number(invoice.totalINR || 0).toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="border-b border-slate-100 text-emerald-700 font-semibold">
                <td className="py-3 px-4">Amount Paid</td>
                <td className="py-3 px-4 text-right font-mono">
                  ₹{Number(invoice.paidINR || 0).toLocaleString('en-IN')}
                </td>
              </tr>
              <tr className="font-black text-[#004e7c]">
                <td className="py-3 px-4">Balance Due</td>
                <td className="py-3 px-4 text-right font-mono">
                  ₹{balance.toLocaleString('en-IN')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-400 text-center pt-4 border-t border-slate-100">
          Computer-generated statement issued through the KonkanArabia Customer Portal. For billing clarification write to {COMPANY_INFO.emails.primary}.
        </p>
      </div>
    </div>
  );
}
