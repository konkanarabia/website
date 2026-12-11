import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import AttendanceRecord from '@/lib/models/AttendanceRecord';
import { requirePortalRoles } from '@/lib/portal-auth';
import { employeeCheckInSchema } from '@/lib/employee-validations';

const STAFF_ROLES = ['employee', 'manager', 'hr', 'admin'] as const;

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles([...STAFF_ROLES]);
    const body = await request.json();
    const parsed = employeeCheckInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid attendance request' },
        { status: 400 },
      );
    }

    await dbConnect();
    const todayKey = new Date().toISOString().split('T')[0];

    if (parsed.data.action === 'checkin') {
      const existing = await AttendanceRecord.findOne({
        userId: user.id,
        dateKey: todayKey,
      }).lean();
      if (existing) {
        return NextResponse.json(
          { success: false, error: 'Already checked in for today.' },
          { status: 400 },
        );
      }

      const rec = await AttendanceRecord.create({
        userId: user.id,
        employeeName: user.name,
        department: user.department,
        dateKey: todayKey,
        checkInAt: new Date(),
        workMode: parsed.data.workMode,
        notes: parsed.data.notes || undefined,
      });

      return NextResponse.json({ success: true, record: rec }, { status: 201 });
    }

    // checkout
    const existing: any = await AttendanceRecord.findOne({
      userId: user.id,
      dateKey: todayKey,
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'You must check in before checking out.' },
        { status: 400 },
      );
    }
    if (existing.checkOutAt) {
      return NextResponse.json(
        { success: false, error: 'Already checked out for today.' },
        { status: 400 },
      );
    }

    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - new Date(existing.checkInAt).getTime());
    existing.checkOutAt = now;
    existing.hoursWorked = Number((diffMs / 3_600_000).toFixed(2));
    if (parsed.data.notes) existing.notes = parsed.data.notes;
    await existing.save();

    return NextResponse.json({ success: true, record: existing });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Attendance operation failed' }, { status: 500 });
  }
}
