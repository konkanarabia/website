'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Award,
  Bell,
  Building2,
  CalendarClock,
  CheckSquare,
  ExternalLink,
  FolderClosed,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PlaneTakeoff,
  Receipt,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { BrandName } from '@/components/BrandName';
import { Button } from '@/components/ui/button';

const EMPLOYEE_LINKS = [
  { href: '/employee', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employee/profile', label: 'My Profile', icon: UserCircle },
  { href: '/employee/directory', label: 'Employee Directory', icon: Users },
  { href: '/employee/departments', label: 'Departments', icon: Building2 },
  { href: '/employee/attendance', label: 'Attendance', icon: CalendarClock },
  { href: '/employee/leaves', label: 'Leaves & Approvals', icon: PlaneTakeoff },
  { href: '/employee/payroll', label: 'Payroll & Payslips', icon: Receipt },
  { href: '/employee/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/employee/documents', label: 'HR Documents', icon: FolderClosed },
  { href: '/employee/performance', label: 'Performance', icon: Award },
  { href: '/employee/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/employee/notifications', label: 'Notifications', icon: Bell },
];

export default function EmployeePortalShell({
  userName,
  userRole,
  department,
  children,
}: {
  userName: string;
  userRole: string;
  department?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/portal/auth/logout', { method: 'POST' });
    router.push('/employee/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link href="/employee" className="flex items-center gap-2">
          <Image src="/logo/KonkanArabia-New-Logo.webp" alt="Logo" width={36} height={36} />
          <span className="font-serif font-bold text-[#004e7c]">Employee Workspace</span>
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
                Employee Portal
              </p>
            </div>
          </Link>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-1">
            <p className="text-xs font-bold text-slate-900 truncate">{userName}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-full bg-[#004e7c] text-white px-2 py-0.5 text-[10px] font-bold uppercase">
                {userRole}
              </span>
              {department && (
                <span className="text-[11px] text-slate-500 truncate">{department}</span>
              )}
            </div>
          </div>

          <nav aria-label="Employee Portal Navigation" className="space-y-1">
            {EMPLOYEE_LINKS.map((item) => {
              const active =
                item.href === '/employee'
                  ? pathname === '/employee'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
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
          <Link href="/" onClick={() => setOpen(false)}>
            <Button variant="outline" size="sm" className="w-full justify-start rounded-xl">
              <ExternalLink className="h-4 w-4 mr-2" />
              Public Site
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
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
