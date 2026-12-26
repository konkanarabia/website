'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  Activity,
  Briefcase,
  Car,
  CreditCard,
  ExternalLink,
  FileText,
  Globe,
  Handshake,
  HeartHandshake,
  Hotel,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Map,
  MessageSquare,
  Plane,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { logout } from '@/app/actions/auth';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { useI18n } from '@/lib/i18n-provider';
import TranslatedText from '@/components/TranslatedText';

type AdminSidebarNavProps = {
  setMobileMenuOpen: (open: boolean) => void;
};

export default function AdminSidebarNav({ setMobileMenuOpen }: AdminSidebarNavProps) {
  const pathname = usePathname();
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const onAdminHome = pathname === '/admin';
  const destinationsActive = onAdminHome && 
    tab !== 'enquiries' && 
    tab !== 'reviews' && 
    tab !== 'vehicles' && 
    tab !== 'visas' && 
    tab !== 'events' &&
    tab !== 'hospitality' &&
    tab !== 'restaurants';
  const enquiriesActive = onAdminHome && tab === 'enquiries';
  const reviewsActive = onAdminHome && tab === 'reviews';

  const navClass = (active: boolean) =>
    `flex items-center px-4 py-3 rounded-lg font-medium transition-colors ${
      active ? 'bg-blue-50 text-blue-700 font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50'
    }`;

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <>
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <Link href="/admin/overview" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/overview') || false)}>
          <LayoutDashboard className="w-5 h-5 mr-3 shrink-0" />
          <TranslatedText text="Executive Overview" />
        </Link>
        <Link href="/admin/marketing" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/marketing') || false)}>
          <Sparkles className="w-5 h-5 mr-3 shrink-0 text-[#A7451F]" />
          <TranslatedText text="AI Marketing & SEO" />
        </Link>
        <Link href="/admin/users" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/users') || false)}>
          <ShieldCheck className="w-5 h-5 mr-3 shrink-0" />
          <TranslatedText text="Users & Roles" />
        </Link>
        <Link href="/admin/bookings" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/bookings') || false)}>
          <CreditCard className="w-5 h-5 mr-3 shrink-0" />
          <TranslatedText text="Bookings & Finance" />
        </Link>
        <Link href="/admin/partners" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/partners') || false)}>
          <Handshake className="w-5 h-5 mr-3 shrink-0" />
          <TranslatedText text="Partners & CRM" />
        </Link>

        <div className="pt-3 mt-3 border-t border-gray-100">
          <p className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            <TranslatedText text="Divisions & Catalog" />
          </p>
          <Link href="/admin" onClick={closeMobile} className={navClass(destinationsActive)}>
            <Map className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Destinations" />
          </Link>
          <Link href="/admin?tab=vehicles" onClick={closeMobile} className={navClass(pathname === '/admin' && searchParams.get('tab') === 'vehicles')}>
            <Car className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Vehicle Rentals" />
          </Link>
          <Link href="/admin?tab=visas" onClick={closeMobile} className={navClass(pathname === '/admin' && searchParams.get('tab') === 'visas')}>
            <Plane className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Visa Processing" />
          </Link>
          <Link href="/admin?tab=events" onClick={closeMobile} className={navClass(pathname === '/admin' && searchParams.get('tab') === 'events')}>
            <HeartHandshake className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Event Management" />
          </Link>
          <Link href="/admin?tab=hospitality" onClick={closeMobile} className={navClass(pathname === '/admin' && searchParams.get('tab') === 'hospitality')}>
            <Hotel className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Hospitality & Stays" />
          </Link>
          <Link href="/admin?tab=restaurants" onClick={closeMobile} className={navClass(pathname === '/admin' && searchParams.get('tab') === 'restaurants')}>
            <Utensils className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Dining & Restaurants" />
          </Link>
          <Link href="/admin?tab=enquiries" onClick={closeMobile} className={navClass(enquiriesActive)}>
            <Inbox className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Enquiries" />
          </Link>
          <Link href="/admin?tab=reviews" onClick={closeMobile} className={navClass(reviewsActive)}>
            <MessageSquare className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Reviews" />
          </Link>
        </div>

        <div className="pt-3 mt-3 border-t border-gray-100">
          <p className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            <TranslatedText text="Talent, CMS & Governance" />
          </p>
          <Link href="/admin/careers" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/careers') || false)}>
            <Briefcase className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Careers & Applicants" />
          </Link>
          <Link href="/admin/team" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/team') || false)}>
            <Users className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Team & Leadership" />
          </Link>
          <Link href="/admin/cms" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/cms') || false)}>
            <FileText className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Content, Gallery & Alerts" />
          </Link>
          <Link href="/admin/pages" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/pages') || false)}>
            <LayoutTemplate className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Pages & Site Content" />
          </Link>
          <Link href="/admin/translations" onClick={closeMobile} className={navClass(pathname === '/admin/translations')}>
            <Globe className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Translation Cache" />
          </Link>
          <Link href="/admin/audit-logs" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/audit-logs') || false)}>
            <Activity className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Audit Logs" />
          </Link>
          <Link href="/admin/settings" onClick={closeMobile} className={navClass(pathname?.startsWith('/admin/settings') || false)}>
            <Settings className="w-5 h-5 mr-3 shrink-0" />
            <TranslatedText text="Website Settings" />
          </Link>
        </div>
        <div className="pt-4 mt-4 border-t border-gray-100">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobile}
            className="flex items-center px-4 py-3 rounded-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-5 h-5 mr-3 shrink-0" />
            {t('common_back_website')}
          </Link>
        </div>
      </nav>
      <div className="p-4 border-t border-gray-200 space-y-2">
        <LocaleSwitcher
          label={t('action_lang_currency')}
          className="w-full justify-start rounded-lg border border-gray-200 text-xs font-semibold text-[#004e7c] gap-2"
        />
        <button
          type="button"
          onClick={async () => {
            await logout();
          }}
          className="flex items-center w-full px-4 py-3 text-red-600 font-medium rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3 shrink-0" />
          <TranslatedText text="Sign Out" />
        </button>
      </div>
    </>
  );
}
