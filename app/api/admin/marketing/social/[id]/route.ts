import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';

const updateSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  caption: z.string().min(5).max(4000).optional(),
  hashtags: z.array(z.string()).optional(),
  cta: z.string().max(300).optional(),
  status: z.enum(['draft', 'review', 'approved', 'archived']).optional(),
  scheduledDate: z.string().nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-social-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.scheduledDate === null) update.scheduledDate = undefined;
    else if (parsed.scheduledDate) update.scheduledDate = new Date(parsed.scheduledDate);
    if (parsed.status === 'approved') update.approvedAt = new Date();
    const updated = await MarketingSocialPost.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true },
    ).lean();
    if (!updated) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-social-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingSocialPost.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
