import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import PageBanner from '@/components/site/PageBanner';
import { PartnerLogoImage } from '@/components/shared/PartnerLogoImage';
import { Button } from '@/components/ui/button';
import { PAYMENT_OPTIONS } from '@/lib/payment-methods';
import { TranslatedText } from '@/components/TranslatedText';
import { getSiteContentSection } from '@/lib/site-content';
import type { FinanceGovernanceData, StatutoryRegData } from '@/lib/site-content-defaults';

export const metadata: Metadata = {
  title: 'Finance, Payment Options, Auditors & Bankers',
  description:
    'Accepted payment methods, Razorpay card links, credit card EMI options, State Bank of India corporate banking (Maharashtra & Goa), and statutory auditors CA Jayanti R. Kulkarni & Company.',
  alternates: { canonical: '/finance' },
};

export default async function FinancePage() {
  const [governance, allRegs] = await Promise.all([
    getSiteContentSection<FinanceGovernanceData>('financeGovernance'),
    getSiteContentSection<StatutoryRegData[]>('statutoryRegistrations'),
  ]);

  const FINANCE_STATUTORY = allRegs.filter((item) =>
    ['Corporate Identification Number (CIN)', 'Permanent Account Number (PAN)', 'Tax Deduction Account Number (TAN)', 'GSTIN'].includes(
      item.label,
    ),
  );

  const FINANCE_DESKS = [
    {
      role: governance.auditors.firmName,
      subtitle: governance.auditors.roles,
      scope: governance.auditors.summary,
      status: governance.auditors.location,
      logo: governance.auditors.logo,
      logoAlt: governance.auditors.logoAlt,
    },
    {
      role: `Our Bankers — ${governance.bankers.name}`,
      subtitle: `Official Corporate Banking (${governance.bankers.regions})`,
      scope: governance.bankers.summary,
      status: `${governance.bankers.regions} · Verified beneficiary details issued directly on official proforma invoices.`,
      logo: governance.bankers.logo,
      logoAlt: governance.bankers.logoAlt,
    },
    {
      role: 'Franchise & Expansion Finance Desk',
      subtitle: 'Business Development & Capital Structuring',
      scope: 'Unit economics review, franchisee capital structuring, and cross-border joint-venture coordination.',
      status: 'Coordinated via Navi Mumbai HQ Finance & Business Development Desk.',
      logo: null,
      logoAlt: '',
    },
  ] as const;
  return (
    <div className="min-h-screen bg-slate-50">
      <PageBanner
        badge="Payments · Billing · Advisory"
        title="Finance, Payment Options &"
        highlight="Advisors"
        description="Transparent settlement channels, flexible EMI options, GST-compliant corporate billing, and financial governance details for KonkanArabia Hospitality & Holiday Group."
        breadcrumbs={[
          { label: 'Finance & Advisors', href: '/finance' },
        ]}
        actions={[
          { label: 'Request Booking Payment Link', href: '/contact' },
          { label: 'Verify Statutory Docs', href: '/certifications', variant: 'secondary' },
        ]}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl py-16 space-y-14">
        {/* Section 1: Payment Options */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <CreditCard className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  <TranslatedText text="Accepted Methods" />
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                  <TranslatedText text="Digital & Card Payment Options" />
                </h2>
              </div>
            </div>
            <Link href="/portal/invoices">
              <Button
                variant="outline"
                className="border-[#004e7c]/30 text-[#004e7c] font-bold rounded-xl"
              >
                <FileText className="h-4 w-4 mr-2" />
                <TranslatedText text="Portal Invoices" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-slate-600 text-base leading-relaxed">
                <TranslatedText text="Travel bookings, Goa PedneCar transfers, hotel stays, and custom packages can be settled securely using Mastercard, Visa, Diners Club, American Express, debit/credit cards, and encrypted Razorpay payment links." />
              </p>
              <div className="flex flex-wrap gap-4 items-center">
                {PAYMENT_OPTIONS.map((option) => (
                  <div
                    key={option.name}
                    className="h-14 w-24 rounded-2xl border border-slate-200 bg-slate-50 p-3 relative flex items-center justify-center shadow-sm"
                  >
                    <PartnerLogoImage
                      src={option.logo}
                      alt={option.name}
                      width={72}
                      height={44}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-amber-50/90 border border-amber-200/80 p-6 space-y-3">
              <h3 className="text-lg font-serif font-bold text-slate-900">
                <TranslatedText text="Credit Card Installment (EMI) Options" />
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                <TranslatedText text="Flexible installment plans are available on major credit cards subject to issuing bank approval, helping families plan international holidays and event bookings comfortably." />
              </p>
              <p className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 pt-1">
                <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0" />
                <span><TranslatedText text="Easy EMI Available via Supported Credit Cards" /></span>
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Bank & Finance Advisors */}
        <section id="advisors" className="space-y-6 scroll-mt-24">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0066a1]">
              <TranslatedText text="Governance, Audit & Banking" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              <TranslatedText text="Statutory Auditors, Corporate Affairs & Bankers" />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FINANCE_STATUTORY.map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-1.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <TranslatedText text={item.label} />
                </p>
                <p className="font-mono text-base font-bold text-[#004e7c] break-all">
                  {item.value}
                </p>
                <p className="text-xs text-slate-600"><TranslatedText text={item.authority} /></p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {FINANCE_DESKS.map((advisor) => (
              <div
                key={advisor.role}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-7 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {advisor.logo ? (
                    <div className="h-14 w-28 rounded-2xl border border-slate-200/80 bg-white px-2.5 py-1.5 flex items-center justify-center shadow-2xs">
                      <Image
                        src={advisor.logo}
                        alt={advisor.logoAlt}
                        width={104}
                        height={44}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="h-14 w-14 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center">
                      <Landmark className="h-6 w-6" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0066a1]">
                      <TranslatedText text={advisor.subtitle} />
                    </p>
                    <h3 className="text-lg font-serif font-bold text-slate-900"><TranslatedText text={advisor.role} /></h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed"><TranslatedText text={advisor.scope} /></p>
                </div>
                <p className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs font-medium text-slate-600">
                  <TranslatedText text={advisor.status} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Billing Support Bar */}
        <section className="rounded-3xl bg-[#004e7c] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Building2 className="h-4 w-4" />
              <TranslatedText text="Corporate & Agency Accounts" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              <TranslatedText text="Need GST Billing, Bank Transfer Details, or Franchise Investment Terms?" />
            </h2>
            <p className="text-sm text-slate-200">
              <TranslatedText text="Reach our Mumbai HQ Accounts & Bookings Desk directly for verified proforma invoices and official payment links." />
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/contact">
              <Button className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl px-6">
                <TranslatedText text="Contact Finance Desk" />
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link href="/terms-and-conditions">
              <Button
                variant="outline"
                className="bg-white/10 border-white/25 text-white hover:bg-white/20 rounded-xl px-5"
              >
                <ShieldCheck className="h-4 w-4 mr-2" />
                <TranslatedText text="Terms & Disclosures" />
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
