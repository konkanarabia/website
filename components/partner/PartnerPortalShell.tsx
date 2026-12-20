'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ExternalLink,
  FolderCheck,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandName } from '@/components/BrandName';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { useI18n } from '@/lib/i18n-provider';
import { Button } from '@/components/ui/button';

const PARTNER_LINKS = [
  { href: '/partner', labelKey: 'common_dashboard', icon: LayoutDashboard },
  { href: '/partner/profile', labelKey: 'common_profile', icon: Building2 },
  { href: '/partner/documents', labelKey: 'common_documents', icon: FolderCheck },
  { href: '/partner/services', labelKey: 'portal_services', icon: Briefcase },
  { href: '/partner/enquiries', labelKey: 'portal_enquiries', icon: Inbox },
  { href: '/partner/reports', labelKey: 'portal_reports', icon: BarChart3 },
  { href: '/partner/notifications', labelKey: 'common_notifications', icon: Bell },
];

export default function PartnerPortalShell({
  companyName,
  partnerType,
  applicationStatus,
  children,
}: {
  companyName: string;
  partnerType: string;
  applicationStatus: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/portal/auth/logout', { method: 'POST' });
    router.push('/partner/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link href="/partner" className="flex items-center gap-2">
          <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={36} height={36} />
          <span className="font-serif font-bold text-[#004e7c]">{t('portal_partner_title')}</span>
        </Link>
        <button type="button" onClick={() => setOpen((p) => !p)} className="p-2 text-[#004e7c]">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <aside
        className={`w-68 md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between fixed md:sticky top-0 h-screen z-20 transition-transform ${
          open ? 'translate-x-0 pt-14 md:pt-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-5 overflow-y-auto">
          <Link href="/" className="hidden md:flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={38} height={38} />
            <div>
              <BrandName className="text-base font-serif font-black" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F274A]/80">
                {t('portal_partner_title')}
              </p>
            </div>
          </Link>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-1">
            <p className="text-xs font-bold text-slate-900 truncate">{companyName}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-full bg-[#004e7c] text-white px-2 py-0.5 text-[10px] font-bold">
                {partnerType}
              </span>
              <span className="inline-block rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase">
                {applicationStatus}
              </span>
            </div>
          </div>

          <nav aria-label="Partner Portal Navigation" className="space-y-1">
            {PARTNER_LINKS.map((item) => {
              const active =
                item.href === '/partner'
                  ? pathname === '/partner'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#004e7c] text-white font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#004e7c]'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{t(item.labelKey)}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <LocaleSwitcher
            label={t('action_lang_currency')}
            className="w-full justify-start rounded-xl border border-slate-200 text-xs font-semibold text-[#004e7c] gap-2"
          />
          <Link href="/" onClick={() => setOpen(false)}>
            <Button variant="outline" size="sm" className="w-full justify-start rounded-xl">
              <ExternalLink className="h-4 w-4 mr-2" />
              {t('common_back_website')}
            </Button>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start rounded-xl text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t('common_sign_out')}
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
