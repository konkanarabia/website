import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Department from '@/lib/models/Department';
import { requirePortalRoles } from '@/lib/portal-auth';
import { departmentUpsertSchema } from '@/lib/employee-validations';
import { recordAuditLog } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['manager', 'hr', 'admin']);
    const body = await request.json();
    const parsed = departmentUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid department data' },
        { status: 400 },
      );
    }

    await dbConnect();
    const dept = await Department.findOneAndUpdate(
      { code: parsed.data.code },
      parsed.data,
      { upsert: true, new: true },
    );

    await recordAuditLog({
      actorRole: user.role,
      actorId: user.id,
      action: 'UPSERT_DEPARTMENT',
      resourceType: 'Department',
      resourceId: parsed.data.code,
      summary: `${user.name} saved department ${parsed.data.name}`,
    });

    return NextResponse.json({ success: true, department: dept });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Only Managers, HR, or Admins can edit departments.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Department save failed' }, { status: 500 });
  }
}
