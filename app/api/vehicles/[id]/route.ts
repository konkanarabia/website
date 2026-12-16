import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Vehicle from '@/lib/models/Vehicle';
import { parseItemId } from '@/lib/route-id';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) {
    return NextResponse.json({ success: false, error: 'Vehicle not found' }, { status: 404 });
  }
  try {
    await dbConnect();
    const vehicle = await Vehicle.findOne({ id }).lean();
    if (!vehicle) {
      return NextResponse.json({ success: false, error: 'Vehicle not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, vehicle });
  } catch (error: any) {
    console.error('GET /api/vehicles/[id] failed:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
