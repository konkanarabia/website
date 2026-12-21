import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { BrandName } from '@/components/BrandName';
import { LocaleSwitcher } from '@/components/locale-switcher';
import TranslatedText from '@/components/TranslatedText';

export default function PortalAuthFrame({
  portalLabel,
  title,
  subtitle,
  children,
}: {
  portalLabel: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <header className="bg-white border-b border-slate-200 py-3 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo/KonkanArabia-New-Logo.webp"
              alt="KonkanArabia Logo"
              width={44}
              height={44}
              className="object-contain"
            />
            <div>
              <BrandName className="text-lg font-serif font-black" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <TranslatedText text={portalLabel} />
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <LocaleSwitcher className="h-8 w-8 rounded-lg border border-slate-200 text-[#004e7c]" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004e7c] hover:text-[#0F274A]"
            >
              <ArrowLeft className="h-4 w-4" />
              <TranslatedText text="Back to Public Website" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-center">
            <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              <TranslatedText text={portalLabel} />
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 pt-1">
              <TranslatedText text={title} />
            </h1>
            <p className="text-sm text-slate-600">
              <TranslatedText text={subtitle} />
            </p>
          </div>
          {children}
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-500">
        KonkanArabia Hospitality &amp; Holiday Group • <TranslatedText text="Role-Protected Portal Access" />
      </footer>
    </div>
  );
}
