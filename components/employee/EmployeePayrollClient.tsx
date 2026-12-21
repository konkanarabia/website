'use client';

import { useState } from 'react';
import { Loader2, Plus, Printer, Receipt } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface PayrollItem {
  _id: string;
  payslipRef: string;
  employeeName: string;
  department?: string;
  monthLabel: string;
  basicINR: number;
  allowancesINR: number;
  deductionsINR: number;
  netPayINR: number;
  status: string;
}

export default function EmployeePayrollClient({
  myPayslipsInitial,
  staffOptions,
  canGenerate,
}: {
  myPayslipsInitial: PayrollItem[];
  staffOptions: { id: string; name: string; department?: string }[];
  canGenerate: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [payslips, setPayslips] = useState<PayrollItem[]>(myPayslipsInitial);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    userId: staffOptions[0]?.id || '',
    monthLabel: '2026-12',
    basicINR: 35000,
    allowancesINR: 5000,
    deductionsINR: 1500,
    status: 'paid',
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/employee/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not generate payslip');
      }
      setPayslips((prev) => [json.record, ...prev]);
      toast({ title: tr('Payslip Issued'), description: json.record.payslipRef });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {canGenerate && staffOptions.length > 0 && (
        <form onSubmit={handleGenerate} className="bg-white rounded-3xl border border-amber-200 shadow-soft p-6 space-y-4 print:hidden">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0066a1]" />
            <TranslatedText text="Generate Employee Payslip (HR / Admin Only)" />
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              className="h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white sm:col-span-2"
            >
              {staffOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.department || tr('Staff')})
                </option>
              ))}
            </select>
            <Input
              value={formData.monthLabel}
              onChange={(e) => setFormData({ ...formData, monthLabel: e.target.value })}
              placeholder="YYYY-MM"
              required
            />
            <Input
              type="number"
              value={formData.basicINR}
              onChange={(e) => setFormData({ ...formData, basicINR: Number(e.target.value) })}
              placeholder={tr('Basic INR')}
              required
            />
            <Input
              type="number"
              value={formData.allowancesINR}
              onChange={(e) => setFormData({ ...formData, allowancesINR: Number(e.target.value) })}
              placeholder={tr('Allowances INR')}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="number"
              value={formData.deductionsINR}
              onChange={(e) => setFormData({ ...formData, deductionsINR: Number(e.target.value) })}
              placeholder={tr('Deductions INR')}
              className="w-40"
            />
            <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <TranslatedText text="Publish Payslip" />}
            </Button>
          </div>
        </form>
      )}

      {payslips.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Receipt className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No payslips published under your profile yet." /></p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end print:hidden">
            <Button variant="outline" size="sm" onClick={() => window.print()} className="rounded-xl">
              <Printer className="h-4 w-4 mr-2" /> <TranslatedText text="Print Payslips" />
            </Button>
          </div>
          {payslips.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#004e7c]">{p.payslipRef}</span>
                  <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 font-bold uppercase">
                    <TranslatedText text={p.status} />
                  </span>
                </div>
                <h3 className="font-bold text-slate-900">
                  {p.employeeName} — <TranslatedText text="Period" /> {p.monthLabel}
                </h3>
                <p className="text-xs text-slate-600">
                  <TranslatedText text="Basic:" /> ₹{p.basicINR.toLocaleString('en-IN')} • <TranslatedText text="Allowances:" /> ₹{p.allowancesINR.toLocaleString('en-IN')} • <TranslatedText text="Deductions:" /> ₹{p.deductionsINR.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold uppercase text-slate-400"><TranslatedText text="Net Disbursement" /></p>
                <p className="text-2xl font-black text-[#004e7c]">
                  ₹{p.netPayINR.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
