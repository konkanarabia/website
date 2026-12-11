import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import EmployeeTask from '@/lib/models/EmployeeTask';
import { requirePortalRoles } from '@/lib/portal-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const { id } = await params;
    const body = await request.json();
    const status = body?.status;

    if (!['todo', 'in_progress', 'review', 'done'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    await dbConnect();
    const task: any = await EmployeeTask.findById(id);
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    if (
      task.assignedToUserId !== user.id &&
      !['manager', 'hr', 'admin'].includes(user.role)
    ) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    task.status = status;
    await task.save();
    return NextResponse.json({ success: true, task });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Task update failed' }, { status: 500 });
  }
}
