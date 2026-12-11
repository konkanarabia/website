import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { BrandName } from '@/components/BrandName';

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
                {portalLabel}
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004e7c] hover:text-[#D9411A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-center">
            <span className="inline-block rounded-full bg-[#004e7c]/10 text-[#004e7c] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              {portalLabel}
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 pt-1">
              {title}
            </h1>
            <p className="text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-500">
        KonkanArabia Hospitality &amp; Holiday Group • Role-Protected Portal Access
      </footer>
    </div>
  );
}
