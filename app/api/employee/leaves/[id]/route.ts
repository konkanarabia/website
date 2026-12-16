import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import LeaveRequest from '@/lib/models/LeaveRequest';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { recordAuditLog } from '@/lib/audit';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const { id } = await params;
    const body = await request.json();
    const nextStatus = body?.status;

    await dbConnect();
    const leave: any = await LeaveRequest.findById(id);
    if (!leave) {
      return NextResponse.json({ success: false, error: 'Leave request not found' }, { status: 404 });
    }

    // Employee can only cancel their own pending leave
    if (nextStatus === 'cancelled') {
      if (leave.userId !== user.id && !['hr', 'admin'].includes(user.role)) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
      if (leave.status !== 'pending') {
        return NextResponse.json({ success: false, error: 'Only pending requests can be cancelled' }, { status: 400 });
      }
      leave.status = 'cancelled';
      await leave.save();
      return NextResponse.json({ success: true, leave });
    }

    // Approval/rejection strictly restricted to manager, hr, or admin
    if (!['manager', 'hr', 'admin'].includes(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Only Managers, HR, or Administrators may approve or reject leaves.' },
        { status: 403 },
      );
    }

    if (!['approved', 'rejected'].includes(nextStatus)) {
      return NextResponse.json({ success: false, error: 'Invalid decision' }, { status: 400 });
    }

    leave.status = nextStatus;
    leave.reviewedByName = user.name;
    leave.reviewerNotes = typeof body?.notes === 'string' ? body.notes.slice(0, 500) : undefined;
    leave.reviewedAt = new Date();
    await leave.save();

    await PortalNotification.create({
      userId: leave.userId,
      title: `Leave Request ${nextStatus.toUpperCase()}`,
      message: `Your ${leave.leaveType} leave (${leave.startDate} to ${leave.endDate}) was ${nextStatus} by ${user.name}.`,
      href: '/employee/leaves',
    });

    await recordAuditLog({
      actorRole: user.role,
      actorId: user.id,
      actorEmail: user.email,
      action: `LEAVE_${nextStatus.toUpperCase()}`,
      resourceType: 'LeaveRequest',
      resourceId: id,
      summary: `${user.name} marked ${leave.employeeName}'s leave as ${nextStatus}`,
    });

    return NextResponse.json({ success: true, leave });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Leave update failed' }, { status: 500 });
  }
}
