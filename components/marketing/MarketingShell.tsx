'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  Bot,
  Calendar,
  Code2,
  ExternalLink,
  FileText,
  Gauge,
  Globe,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  TrendingUp,
  Users2,
  Wand2,
  X,
} from 'lucide-react';
import { Toaster } from 'sonner';

interface NavGroup {
  label: string;
  items: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ href: '/admin/marketing', label: 'Overview Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Content & Offers',
    items: [
      { href: '/admin/marketing/offers', label: 'Daily Offers', icon: Tag },
      { href: '/admin/marketing/blog', label: 'AI Blog Generator', icon: FileText },
      { href: '/admin/marketing/social', label: 'Social Media Studio', icon: Share2 },
      { href: '/admin/marketing/calendar', label: 'Content Calendar', icon: Calendar },
    ],
  },
  {
    label: 'SEO & Growth',
    items: [
      { href: '/admin/marketing/seo-optimization', label: 'AI SEO Optimisation', icon: Wand2 },
      { href: '/admin/marketing/seo-audit', label: 'Website SEO Audit', icon: Search },
      { href: '/admin/marketing/keywords', label: 'Keyword Research', icon: TrendingUp },
      { href: '/admin/marketing/local-seo', label: 'Local SEO', icon: MapPin },
      { href: '/admin/marketing/schema', label: 'Schema Markup', icon: Code2 },
      { href: '/admin/marketing/competitors', label: 'Competitor Analysis', icon: Users2 },
    ],
  },
  {
    label: 'Google Integrations',
    items: [
      { href: '/admin/marketing/search-console', label: 'Search Console', icon: Globe },
      { href: '/admin/marketing/analytics', label: 'Analytics (GA4)', icon: BarChart3 },
      { href: '/admin/marketing/pagespeed', label: 'PageSpeed Insights', icon: Gauge },
    ],
  },
  {
    label: 'Operations & Admin',
    items: [
      { href: '/admin/marketing/reports', label: 'Marketing Reports', icon: FileText },
      { href: '/admin/marketing/automation', label: 'Automation', icon: Bot },
      { href: '/admin/marketing/settings', label: 'Admin Settings', icon: Settings },
    ],
  },
];

export default function MarketingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('ka_mkt_theme');
      if (saved === 'dark') setDark(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('ka_mkt_theme', next ? 'dark' : 'light');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activeTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((item) =>
      item.href === '/admin/marketing' ? pathname === item.href : pathname?.startsWith(item.href),
    )?.label || 'AI Marketing & SEO';

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
        {/* Mobile Backdrop */}
        {sidebarOpen ? (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col transition-transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <Link href="/admin/marketing" className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A7451F] to-[#B1843E] text-white flex items-center justify-center shadow-sm shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight truncate">KonkanArabia</p>
                <p className="text-[11px] font-medium text-[#A7451F] dark:text-[#D1A054] truncate">
                  AI SEO & Marketing
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Marketing Navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === '/admin/marketing'
                        ? pathname === item.href
                        : pathname?.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#A7451F]/10 text-[#A7451F] dark:bg-[#D1A054]/15 dark:text-[#D1A054] font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-3 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website Admin
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-20 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-4 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base lg:text-lg font-bold tracking-tight truncate">
                  {activeTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Website Admin</span>
              </Link>
              <a
                href="https://konkanarabiahospitalitygroup.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Live Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span
                className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 whitespace-nowrap"
                title="AI outputs remain drafts until approved and exported manually. No automatic live-site edits."
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Draft-Only Safety Mode
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
