import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PartnerService from '@/lib/models/PartnerService';
import { requirePortalRoles } from '@/lib/portal-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const { id } = await params;
    const body = await request.json();

    await dbConnect();
    const query = user.role === 'admin' ? { _id: id } : { _id: id, userId: user.id };
    const updated = await PartnerService.findOneAndUpdate(
      query,
      {
        ...(typeof body?.isActive === 'boolean' ? { isActive: body.isActive } : {}),
        ...(typeof body?.indicativeRateINR === 'number'
          ? { indicativeRateINR: Math.max(0, body.indicativeRateINR) }
          : {}),
      },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, service: updated });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePortalRoles(['partner', 'admin']);
    const { id } = await params;

    await dbConnect();
    const query = user.role === 'admin' ? { _id: id } : { _id: id, userId: user.id };
    await PartnerService.findOneAndDelete(query);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 500 });
  }
}
