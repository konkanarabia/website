import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import EmployeeTask from '@/lib/models/EmployeeTask';
import User from '@/lib/models/User';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { employeeTaskCreateSchema } from '@/lib/employee-validations';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
    const body = await request.json();
    const parsed = employeeTaskCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid task data' },
        { status: 400 },
      );
    }

    await dbConnect();
    const targetUserId = parsed.data.assignedToUserId || user.id;

    // Only managers, HR, and admins can assign tasks to other staff members
    if (
      targetUserId !== user.id &&
      !['manager', 'hr', 'admin'].includes(user.role)
    ) {
      return NextResponse.json(
        { success: false, error: 'Only Managers, HR, or Admins can assign tasks to teammates.' },
        { status: 403 },
      );
    }

    let assigneeName = user.name;
    let assigneeDept = user.department;
    if (targetUserId !== user.id) {
      const targetUser: any = await User.findById(targetUserId).lean();
      if (!targetUser) {
        return NextResponse.json({ success: false, error: 'Target employee not found' }, { status: 404 });
      }
      assigneeName = String(targetUser.name);
      assigneeDept = targetUser.department ? String(targetUser.department) : undefined;
    }

    const task = await EmployeeTask.create({
      title: parsed.data.title,
      description: parsed.data.description || undefined,
      assignedToUserId: targetUserId,
      assignedToName: assigneeName,
      assignedByName: user.name,
      department: assigneeDept,
      priority: parsed.data.priority,
      dueDate: parsed.data.dueDate || undefined,
      status: 'todo',
    });

    if (targetUserId !== user.id) {
      await PortalNotification.create({
        userId: targetUserId,
        title: `New Task Assigned: ${parsed.data.title}`,
        message: `Assigned by ${user.name}${parsed.data.dueDate ? ` (Due ${parsed.data.dueDate})` : ''}.`,
        href: '/employee/tasks',
      });
    }

    return NextResponse.json({ success: true, task }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Failed to create task' }, { status: 500 });
  }
}
