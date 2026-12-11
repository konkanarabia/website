import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerService from '@/lib/models/PartnerService';
import PartnerProfile from '@/lib/models/PartnerProfile';
import { requirePortalRoles } from '@/lib/portal-auth';
import { partnerServiceSchema } from '@/lib/partner-validations';

export async function POST(request: Request) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const body = await request.json();
    const parsed = partnerServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid service payload' },
        { status: 400 },
      );
    }

    await dbConnect();
    const profile: any = await PartnerProfile.findOne({ userId: user.id }).select('companyName').lean();

    const service = await PartnerService.create({
      userId: user.id,
      partnerCompany: profile?.companyName || user.name,
      ...parsed.data,
    });

    return NextResponse.json({ success: true, service }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Service creation failed' }, { status: 500 });
  }
}
