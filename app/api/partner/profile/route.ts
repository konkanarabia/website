import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerProfile from '@/lib/models/PartnerProfile';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import { partnerProfileUpdateSchema } from '@/lib/partner-validations';

export async function PATCH(request: Request) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const body = await request.json();
    const parsed = partnerProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid profile update' },
        { status: 400 },
      );
    }

    await dbConnect();
    const d = parsed.data;
    await Promise.all([
      PartnerProfile.updateOne({ userId: user.id }, { $set: d }),
      User.updateOne(
        { _id: user.id },
        { $set: { name: d.contactName, phone: d.phone, city: d.city, country: d.country } },
      ),
    ]);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Profile update failed' }, { status: 500 });
  }
}
