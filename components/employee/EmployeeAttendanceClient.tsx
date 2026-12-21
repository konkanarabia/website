'use client';

import { useState } from 'react';
import { Clock, LogIn, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface AttendanceItem {
  _id: string;
  employeeName: string;
  department?: string;
  dateKey: string;
  checkInAt: string;
  checkOutAt?: string;
  workMode: string;
  hoursWorked: number;
  notes?: string;
}

export default function EmployeeAttendanceClient({
  todayRecordInitial,
  myHistoryInitial,
  teamRecords,
  canViewTeam,
}: {
  todayRecordInitial: AttendanceItem | null;
  myHistoryInitial: AttendanceItem[];
  teamRecords: AttendanceItem[];
  canViewTeam: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [todayRecord, setTodayRecord] = useState<AttendanceItem | null>(todayRecordInitial);
  const [history, setHistory] = useState<AttendanceItem[]>(myHistoryInitial);
  const [workMode, setWorkMode] = useState<'Office' | 'Remote' | 'Field / Site'>('Office');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: 'checkin' | 'checkout') => {
    setLoading(true);
    try {
      const res = await fetch('/api/employee/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, workMode, notes }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Attendance update failed');
      }
      setTodayRecord(json.record);
      setHistory((prev) => {
        const rest = prev.filter((r) => r._id !== json.record._id);
        return [json.record, ...rest];
      });
      toast({
        title: action === 'checkin' ? tr('Checked In Successfully') : tr('Checked Out Successfully'),
      });
    } catch (err: any) {
      toast({
        title: tr('Attendance Error'),
        description: err?.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase text-amber-700">
            <Clock className="h-4 w-4" />
            <span><TranslatedText text="Today's Shift Status" /></span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-900">
            {!todayRecord
              ? tr('Not Checked In Yet')
              : !todayRecord.checkOutAt
              ? `${tr('Checked In')} (${tr(todayRecord.workMode)}) ${tr('since')} ${new Date(todayRecord.checkInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : `${tr('Shift Completed')} — ${todayRecord.hoursWorked} ${tr('hrs logged')}`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!todayRecord && (
            <>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as typeof workMode)}
                className="h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white font-medium"
              >
                <option value="Office">{tr('Office Desk')}</option>
                <option value="Remote">{tr('Remote')}</option>
                <option value="Field / Site">{tr('Field / Site Visit')}</option>
              </select>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tr('Shift note (optional)')}
                className="h-11 w-48 rounded-xl"
              />
              <Button
                type="button"
                disabled={loading}
                onClick={() => handleAction('checkin')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 px-6 rounded-xl"
              >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LogIn className="h-4 w-4 mr-2" />}
                <TranslatedText text="Check In" />
              </Button>
            </>
          )}
          {todayRecord && !todayRecord.checkOutAt && (
            <Button
              type="button"
              disabled={loading}
              onClick={() => handleAction('checkout')}
              className="bg-[#D9411A] hover:bg-[#b93514] text-white font-bold h-11 px-6 rounded-xl"
            >
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LogOut className="h-4 w-4 mr-2" />}
              <TranslatedText text="Check Out Now" />
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-serif font-bold text-lg text-slate-900">
          <TranslatedText text="My Attendance Log" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 px-5"><TranslatedText text="Date" /></th>
                <th className="py-3 px-5"><TranslatedText text="Mode" /></th>
                <th className="py-3 px-5"><TranslatedText text="Check-In" /></th>
                <th className="py-3 px-5"><TranslatedText text="Check-Out" /></th>
                <th className="py-3 px-5"><TranslatedText text="Hours" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    <TranslatedText text="No attendance records logged yet." />
                  </td>
                </tr>
              ) : (
                history.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 px-5 font-mono font-semibold text-slate-900">{r.dateKey}</td>
                    <td className="py-3 px-5"><TranslatedText text={r.workMode} /></td>
                    <td className="py-3 px-5">{new Date(r.checkInAt).toLocaleTimeString()}</td>
                    <td className="py-3 px-5">{r.checkOutAt ? new Date(r.checkOutAt).toLocaleTimeString() : tr('Active')}</td>
                    <td className="py-3 px-5 font-bold text-[#004e7c]">{r.hoursWorked || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {canViewTeam && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-serif font-bold text-lg text-slate-900">
              <TranslatedText text="Team Attendance Overview (Manager / HR View)" />
            </h3>
            <span className="text-xs font-bold uppercase text-[#0066a1]"><TranslatedText text="Recent Entries" /></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                  <th className="py-3 px-5"><TranslatedText text="Staff Member" /></th>
                  <th className="py-3 px-5"><TranslatedText text="Department" /></th>
                  <th className="py-3 px-5"><TranslatedText text="Date" /></th>
                  <th className="py-3 px-5"><TranslatedText text="Mode" /></th>
                  <th className="py-3 px-5"><TranslatedText text="Hours" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teamRecords.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 px-5 font-bold text-slate-900">{r.employeeName}</td>
                    <td className="py-3 px-5 text-slate-600">{r.department || tr('General')}</td>
                    <td className="py-3 px-5 font-mono">{r.dateKey}</td>
                    <td className="py-3 px-5"><TranslatedText text={r.workMode} /></td>
                    <td className="py-3 px-5 font-bold">{r.hoursWorked || tr('Active')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
