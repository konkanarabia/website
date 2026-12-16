import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerEnquiry from '@/lib/models/PartnerEnquiry';
import { requirePortalRoles } from '@/lib/portal-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const { id } = await params;
    const body = await request.json();

    const allowed = new Set(['new', 'quoted', 'confirmed', 'completed', 'declined']);
    if (!allowed.has(body?.status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    await dbConnect();
    const query = user.role === 'admin' ? { _id: id } : { _id: id, partnerUserId: user.id };
    const updated = await PartnerEnquiry.findOneAndUpdate(
      query,
      {
        status: body.status,
        ...(typeof body?.partnerResponse === 'string'
          ? { partnerResponse: body.partnerResponse.slice(0, 1500) }
          : {}),
      },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Enquiry not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, enquiry: updated });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Enquiry update failed' }, { status: 500 });
  }
}
