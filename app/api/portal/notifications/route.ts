import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PortalNotification from '@/lib/models/PortalNotification';
import { requireCustomerPortalUser } from '@/lib/portal-auth';

export async function PATCH(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();

    await dbConnect();
    if (body?.markAll) {
      await PortalNotification.updateMany(
        { userId: user.id, isRead: false },
        { $set: { isRead: true } },
      );
      return NextResponse.json({ success: true });
    }

    if (typeof body?.id === 'string') {
      await PortalNotification.updateOne(
        { _id: body.id, userId: user.id },
        { $set: { isRead: true } },
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
  }
}
