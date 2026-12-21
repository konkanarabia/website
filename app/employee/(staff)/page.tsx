import Link from 'next/link';
import {
  Bell,
  CalendarClock,
  CheckSquare,
  Megaphone,
  PlaneTakeoff,
  Receipt,
} from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import AttendanceRecord from '@/lib/models/AttendanceRecord';
import LeaveRequest from '@/lib/models/LeaveRequest';
import EmployeeTask from '@/lib/models/EmployeeTask';
import PayrollRecord from '@/lib/models/PayrollRecord';
import Announcement from '@/lib/models/Announcement';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeDashboardPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const todayKey = new Date().toISOString().split('T')[0];
  const canApprove = ['manager', 'hr', 'admin'].includes(user.role);

  const [
    todayAttendance,
    openTasksCount,
    myPendingLeaves,
    teamPendingLeaves,
    payslipCount,
    announcements,
    unreadNotifications,
  ] = await Promise.all([
    AttendanceRecord.findOne({ userId: user.id, dateKey: todayKey }).lean(),
    EmployeeTask.countDocuments({
      assignedToUserId: user.id,
      status: { $in: ['todo', 'in_progress', 'review'] },
    }),
    LeaveRequest.countDocuments({ userId: user.id, status: 'pending' }),
    canApprove ? LeaveRequest.countDocuments({ status: 'pending' }) : Promise.resolve(0),
    PayrollRecord.countDocuments({ userId: user.id }),
    Announcement.find().sort({ isPinned: -1, createdAt: -1 }).limit(3).lean(),
    PortalNotification.countDocuments({ userId: user.id, isRead: false }),
  ]);

  const cards = [
    {
      label: "Today's Shift",
      value: todayAttendance ? ((todayAttendance as any).checkOutAt ? 'Done' : 'Active') : 'Idle',
      href: '/employee/attendance',
      icon: CalendarClock,
    },
    { label: 'Active Tasks', value: openTasksCount, href: '/employee/tasks', icon: CheckSquare },
    {
      label: canApprove ? 'Approvals Queue' : 'Pending Leaves',
      value: canApprove ? teamPendingLeaves : myPendingLeaves,
      href: '/employee/leaves',
      icon: PlaneTakeoff,
    },
    { label: 'Payslips Issued', value: payslipCount, href: '/employee/payroll', icon: Receipt },
    { label: 'Announcements', value: announcements.length, href: '/employee/announcements', icon: Megaphone },
    { label: 'Unread Alerts', value: unreadNotifications, href: '/employee/notifications', icon: Bell },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            <TranslatedText text="Role:" /> <TranslatedText text={user.role} /> {user.department ? `• ${user.department}` : ''}
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-0.5">
            <TranslatedText text="Welcome" />, {user.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            <TranslatedText text="Internal workspace for KonkanArabia staff, division coordinators, managers, and HR." />
          </p>
        </div>
        <Link href="/employee/attendance">
          <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
            <TranslatedText text="Manage Check-In / Shift" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-lift p-5 flex items-center justify-between gap-3 transition-all"
          >
            <div>
              <p className="text-xs font-bold uppercase text-slate-500"><TranslatedText text={c.label} /></p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                {typeof c.value === 'string' ? <TranslatedText text={c.value} /> : c.value}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
              <c.icon className="h-5 w-5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold text-slate-900"><TranslatedText text="Recent Announcements" /></h2>
          <Link href="/employee/announcements" className="text-xs font-bold text-[#0066a1] hover:underline">
            <TranslatedText text="All Memos →" />
          </Link>
        </div>
        {announcements.length === 0 ? (
          <p className="text-sm text-slate-500"><TranslatedText text="No company announcements posted yet." /></p>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((a: any) => (
              <div key={String(a._id)} className="py-3 space-y-1">
                <p className="text-xs font-bold text-amber-700 uppercase">{a.category}</p>
                <p className="font-bold text-slate-900">{a.title}</p>
                <p className="text-sm text-slate-600 line-clamp-2">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
