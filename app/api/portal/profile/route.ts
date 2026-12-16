import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { customerProfileUpdateSchema } from '@/lib/portal-validations';

export async function PATCH(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();
    const parsed = customerProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid profile update' },
        { status: 400 },
      );
    }

    await dbConnect();
    const d = parsed.data;
    await User.updateOne(
      { _id: user.id },
      {
        $set: {
          name: d.name,
          phone: d.phone || undefined,
          city: d.city || undefined,
          country: d.country || undefined,
          preferredCurrency: d.preferredCurrency,
        },
      },
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update profile' }, { status: 500 });
  }
}
