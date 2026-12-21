import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CreditCard, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PartnerLogoImage } from '@/components/shared/PartnerLogoImage';
import TranslatedText from '@/components/TranslatedText';
import { PAYMENT_OPTIONS } from '@/lib/payment-methods';
import { DEFAULT_FINANCE_GOVERNANCE, type FinanceGovernanceData } from '@/lib/site-content-defaults';

function buildHighlights(governance: FinanceGovernanceData) {
  return [
    {
      key: 'auditors',
      logo: governance.auditors.logo,
      logoAlt: governance.auditors.logoAlt,
      title: governance.auditors.firmName,
      compactMeta: `Statutory Auditors · ${governance.auditors.location}`,
      fullMeta: `${governance.auditors.roles} · ${governance.auditors.location}`,
    },
    {
      key: 'bankers',
      logo: governance.bankers.logo,
      logoAlt: governance.bankers.logoAlt,
      title: `Our Bankers — ${governance.bankers.name}`,
      compactMeta: governance.bankers.regions,
      fullMeta: `Official Corporate Banking (${governance.bankers.regions})`,
    },
  ] as const;
}

function GovernanceCards({
  compact = false,
  governance,
}: {
  compact?: boolean;
  governance: FinanceGovernanceData;
}) {
  const highlights = buildHighlights(governance);
  return (
    <div className={compact ? 'grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1' : 'grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm'}>
      {highlights.map((item) => (
        <div
          key={item.key}
          className={
            compact
              ? 'rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2'
              : 'rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5'
          }
        >
          <div
            className={
              compact
                ? 'h-10 w-20 rounded-xl bg-white border border-slate-200/80 px-2 py-1 flex items-center justify-center'
                : 'h-11 w-24 rounded-xl bg-white border border-slate-200 px-2 py-1 flex items-center justify-center'
            }
          >
            <Image
              src={item.logo}
              alt={item.logoAlt}
              width={compact ? 72 : 88}
              height={compact ? 32 : 36}
              className="w-full h-full object-contain"
            />
          </div>
          <div className={compact ? undefined : 'space-y-1'}>
            <p className={compact ? 'text-xs font-bold text-[#004e7c] leading-snug' : 'font-bold text-[#004e7c] leading-snug'}>
              <TranslatedText text={item.title} />
            </p>
            <p className={compact ? 'text-[11px] text-slate-600' : 'text-xs text-slate-600 leading-relaxed'}>
              <TranslatedText text={compact ? item.compactMeta : item.fullMeta} />
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Homepage & /finance Section: Payment Options & (in full mode) Bank & Finance Advisors.
 */
export default function FinanceSection({
  compact = false,
  governance,
}: {
  compact?: boolean;
  governance?: FinanceGovernanceData;
}) {
  const gov = governance ?? DEFAULT_FINANCE_GOVERNANCE;
  if (compact) {
    return (
      <section
        id="finance"
        className="py-12 bg-slate-50 border-y border-slate-200/80 scroll-mt-20"
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="rounded-3xl border border-slate-200/80 bg-white shadow-soft p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                <CreditCard className="h-3.5 w-3.5" />
                <TranslatedText text="Payments & Easy EMI" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 tracking-tight">
                <TranslatedText text="Flexible Card Payments & GST Billing" />
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                <TranslatedText text="Encrypted Razorpay links supporting Mastercard, Visa, Diners Club, American Express, Credit Card EMI options, and GST billing." />
              </p>
              <GovernanceCards compact governance={gov} />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              <div className="flex flex-wrap gap-2.5 items-center">
                {PAYMENT_OPTIONS.map((option) => (
                  <div
                    key={option.name}
                    className="h-10 w-16 rounded-xl border border-slate-200/80 bg-slate-50 px-2 py-1 relative flex items-center justify-center"
                  >
                    <PartnerLogoImage
                      src={option.logo}
                      alt={option.name}
                      width={52}
                      height={32}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
              <Link href="/finance" className="shrink-0">
                <Button className="bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-5">
                  <TranslatedText text="Finance & Advisors" />
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="finance"
      className="py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-20"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-[#004e7c]/10 border border-[#004e7c]/20 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#004e7c] mb-3">
            Settlements · Advisory · Compliance
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-slate-900 tracking-tight">
            <TranslatedText text="Finance, Payment Options & Advisors" />
          </h2>
          <p className="text-slate-600 text-base sm:text-lg mt-3 leading-relaxed">
            Transparent domestic and international payment options alongside GST-compliant invoicing
            and corporate finance advisory support.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: Payment Options & Easy EMI */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Digital &amp; Card Payments
                  </p>
                  <h3 className="text-2xl font-serif font-bold text-slate-900">
                    <TranslatedText text="Payment Options & EMI" />
                  </h3>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We accept Mastercard, Visa, Diners Club, American Express, and domestic/international
                cards via Razorpay encrypted payment links, plus flexible Credit Card EMI options
                based on issuing bank eligibility.
              </p>

              <div className="flex flex-wrap gap-4 items-center py-2">
                {PAYMENT_OPTIONS.map((option) => (
                  <div
                    key={option.name}
                    className="h-12 w-20 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 relative flex items-center justify-center"
                  >
                    <PartnerLogoImage
                      src={option.logo}
                      alt={option.name}
                      width={64}
                      height={40}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-amber-900 text-sm">
                  ✓ Easy Credit Card EMI &amp; Encrypted Links
                </p>
                <p className="text-xs text-amber-800 mt-0.5">
                  GST invoices issued automatically via Customer Portal
                </p>
              </div>
              <Link href="/finance" className="shrink-0">
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl"
                >
                  Details
                </Button>
              </Link>
            </div>
          </div>

          {/* Card 2: Bank & Finance Advisors */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 border border-[#004e7c]/20 text-[#004e7c] flex items-center justify-center shrink-0">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0066a1]">
                    Governance, Audit &amp; Banking
                  </p>
                  <h3 className="text-2xl font-serif font-bold text-slate-900">
                    Auditors, Corporate Affairs &amp; Bankers
                  </h3>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Statutory tax compliance (CIN: U55101PN2023PTC225460 · GSTIN: 27AAKCK6182G1Z7 ·
                PAN: AAKCK6182G), audited financial governance, and official banking across{' '}
                {gov.bankers.regions}.
              </p>

              <GovernanceCards governance={gov} />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/finance" className="flex-1 sm:flex-none">
                <Button className="w-full bg-[#004e7c] hover:bg-[#003b5e] text-white font-bold rounded-xl px-5">
                  <span>View Finance &amp; Advisors</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/certifications">
                <Button
                  variant="outline"
                  className="border-slate-300 text-slate-700 font-semibold rounded-xl px-5"
                >
                  Tax &amp; Statutory Docs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
