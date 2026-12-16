import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Event from '@/lib/models/Event';
import { parseItemId } from '@/lib/route-id';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) {
    return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
  }
  try {
    await dbConnect();
    const event = await Event.findOne({ id }).lean();
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    console.error('GET /api/events/[id] failed:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
