import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import LeaveRequest from '@/lib/models/LeaveRequest';
import { requirePortalRoles } from '@/lib/portal-auth';
import { leaveRequestSchema } from '@/lib/employee-validations';

const STAFF_ROLES = ['employee', 'manager', 'hr', 'admin'] as const;

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles([...STAFF_ROLES]);
    const body = await request.json();
    const parsed = leaveRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid leave submission' },
        { status: 400 },
      );
    }

    if (new Date(parsed.data.endDate) < new Date(parsed.data.startDate)) {
      return NextResponse.json(
        { success: false, error: 'End date cannot precede start date' },
        { status: 400 },
      );
    }

    await dbConnect();
    const leave = await LeaveRequest.create({
      userId: user.id,
      employeeName: user.name,
      department: user.department,
      ...parsed.data,
      status: 'pending',
    });

    return NextResponse.json({ success: true, leave }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Leave request failed' }, { status: 500 });
  }
}
