import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Announcement from '@/lib/models/Announcement';
import { requirePortalRoles } from '@/lib/portal-auth';
import { announcementCreateSchema } from '@/lib/employee-validations';
import { recordAuditLog } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['hr', 'admin']);
    const body = await request.json();
    const parsed = announcementCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid announcement' },
        { status: 400 },
      );
    }

    await dbConnect();
    const item = await Announcement.create({
      ...parsed.data,
      authorName: user.name,
    });

    await recordAuditLog({
      actorRole: user.role,
      actorId: user.id,
      action: 'CREATE_ANNOUNCEMENT',
      resourceType: 'Announcement',
      resourceId: String(item._id),
      summary: `${user.name} published company announcement "${parsed.data.title}"`,
    });

    return NextResponse.json({ success: true, announcement: item }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Restricted to HR & Administrators.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Failed to post announcement' }, { status: 500 });
  }
}
