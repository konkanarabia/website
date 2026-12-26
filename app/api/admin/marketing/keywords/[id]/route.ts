import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';

const updateSchema = z.object({
  cluster: z.string().max(80).optional(),
  intent: z
    .enum(['informational', 'commercial', 'transactional', 'navigational', 'local'])
    .optional(),
  location: z.string().max(100).optional(),
  targetUrl: z.string().max(250).optional(),
  difficultyEstimate: z.enum(['low', 'medium', 'high']).optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  currentRankNote: z.string().max(240).optional(),
  status: z.enum(['tracking', 'planned', 'targeted', 'archived']).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-keywords-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const updated = await MarketingKeyword.findByIdAndUpdate(id, { $set: parsed }, { new: true }).lean();
    if (!updated) return NextResponse.json({ error: 'Keyword not found.' }, { status: 404 });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-keywords-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingKeyword.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
