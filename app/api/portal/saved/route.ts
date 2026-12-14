import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SavedItem from '@/lib/models/SavedItem';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { z } from 'zod';

const saveSchema = z.object({
  itemType: z.enum(['destination', 'package', 'hospitality']).default('destination'),
  itemKey: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(160).optional(),
  image: z.string().trim().max(500).optional(),
  href: z.string().trim().min(1).max(200),
});

export async function GET() {
  try {
    const user = await requireCustomerPortalUser();
    await dbConnect();
    const items = await SavedItem.find({ userId: user.id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to load saved items' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const body = await request.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid item data' }, { status: 400 });
    }

    await dbConnect();
    await SavedItem.findOneAndUpdate(
      { userId: user.id, itemKey: parsed.data.itemKey },
      { userId: user.id, ...parsed.data },
      { upsert: true, new: true },
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Failed to save item' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireCustomerPortalUser();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });

    await dbConnect();
    await SavedItem.findOneAndDelete({ _id: id, userId: user.id });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 500 });
  }
}
