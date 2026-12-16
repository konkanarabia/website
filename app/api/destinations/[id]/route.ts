import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Destination from '@/lib/models/Destination';
import { parseItemId } from '@/lib/route-id';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = parseItemId((await params).id);
  if (id === null) {
    return NextResponse.json({ success: false, error: 'Destination not found' }, { status: 404 });
  }

  try {
    await dbConnect();
    const destination = await Destination.findOne({ id }).lean();
    
    if (!destination) {
      return NextResponse.json({ success: false, error: 'Destination not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, destination });
  } catch (error: any) {
    console.error('GET /api/destinations/[id] failed:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
