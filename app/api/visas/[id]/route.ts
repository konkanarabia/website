import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Visa from '@/lib/models/Visa';
import { parseItemId } from '@/lib/route-id';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = parseItemId((await params).id);
  if (id === null) {
    return NextResponse.json({ success: false, error: 'Visa not found' }, { status: 404 });
  }
  try {
    await dbConnect();
    const visa = await Visa.findOne({ id }).lean();
    if (!visa) {
      return NextResponse.json({ success: false, error: 'Visa not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, visa });
  } catch (error: any) {
    console.error('GET /api/visas/[id] failed:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
