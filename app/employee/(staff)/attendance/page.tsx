import dbConnect from '@/lib/mongodb';
import AttendanceRecord from '@/lib/models/AttendanceRecord';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeAttendanceClient from '@/components/employee/EmployeeAttendanceClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeAttendancePage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const todayKey = new Date().toISOString().split('T')[0];
  const canViewTeam = ['manager', 'hr', 'admin'].includes(user.role);

  const [todayRecord, myHistory, teamRecords] = await Promise.all([
    AttendanceRecord.findOne({ userId: user.id, dateKey: todayKey }).lean(),
    AttendanceRecord.find({ userId: user.id }).sort({ dateKey: -1 }).limit(30).lean(),
    canViewTeam
      ? AttendanceRecord.find().sort({ dateKey: -1, checkInAt: -1 }).limit(30).lean()
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Attendance Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Daily shift Check-In / Check-Out tracking and work-mode logs." />
        </p>
      </div>
      <EmployeeAttendanceClient
        todayRecordInitial={todayRecord ? JSON.parse(JSON.stringify(todayRecord)) : null}
        myHistoryInitial={JSON.parse(JSON.stringify(myHistory))}
        teamRecords={JSON.parse(JSON.stringify(teamRecords))}
        canViewTeam={canViewTeam}
      />
    </div>
  );
}
