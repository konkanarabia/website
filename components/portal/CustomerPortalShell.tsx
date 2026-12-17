'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Bell,
  Bookmark,
  CalendarCheck,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquareHeart,
  UserCircle,
  X,
  ExternalLink,
} from 'lucide-react';
import { BrandName } from '@/components/BrandName';
import { Button } from '@/components/ui/button';

const PORTAL_LINKS = [
  { href: '/portal', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/portal/profile', label: 'My Profile', icon: UserCircle },
  { href: '/portal/bookings', label: 'My Bookings', icon: CalendarCheck },
  { href: '/portal/saved', label: 'Saved Packages', icon: Bookmark },
  { href: '/portal/documents', label: 'Travel Documents', icon: FolderOpen },
  { href: '/portal/invoices', label: 'Invoices & Payments', icon: FileText },
  { href: '/portal/notifications', label: 'Notifications', icon: Bell },
  { href: '/portal/tickets', label: 'Support Tickets', icon: LifeBuoy },
  { href: '/portal/feedback', label: 'Customer Feedback', icon: MessageSquareHeart },
];

export default function CustomerPortalShell({
  userName,
  userEmail,
  children,
}: {
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/portal/auth/logout', { method: 'POST' });
    router.push('/portal/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link href="/portal" className="flex items-center gap-2">
          <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={36} height={36} />
          <span className="font-serif font-bold text-[#004e7c]">Customer Portal</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen((p) => !p)}
          className="p-2 rounded-lg text-[#004e7c]"
          aria-label="Toggle portal menu"
        >
          {drawerOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`w-68 md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between fixed md:sticky top-0 h-screen z-20 transition-transform ${
          drawerOpen ? 'translate-x-0 pt-14 md:pt-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <Link href="/" className="hidden md:flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={40} height={40} />
            <div>
              <BrandName className="text-base font-serif font-black" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F274A]/80">
                Customer Portal
              </p>
            </div>
          </Link>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
            <p className="text-xs font-bold text-slate-900 truncate">{userName}</p>
            <p className="text-[11px] text-slate-500 truncate">{userEmail}</p>
          </div>

          <nav aria-label="Customer Portal Navigation" className="space-y-1">
            {PORTAL_LINKS.map((item) => {
              const active =
                item.href === '/portal'
                  ? pathname === '/portal'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#004e7c] text-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#004e7c]'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <Link href="/" onClick={() => setDrawerOpen(false)}>
            <Button variant="outline" size="sm" className="w-full justify-start rounded-xl text-slate-700">
              <ExternalLink className="h-4 w-4 mr-2" />
              Browse Website
            </Button>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
