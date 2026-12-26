import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

const updateSchema = z.object({
  status: z.enum(['draft', 'approved', 'dismissed', 'implemented_manually']).optional(),
  aiSolution: z.string().max(4000).optional(),
  optimizedTitleDraft: z.string().max(180).optional(),
  optimizedMetaDraft: z.string().max(320).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-seo-recs-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.status === 'approved') update.approvedAt = new Date();
    const updated = await MarketingSeoRecommendation.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true },
    ).lean();
    if (!updated) return NextResponse.json({ error: 'Recommendation not found.' }, { status: 404 });

    await writeMarketingAuditLog({
      action: parsed.status ? `seo_rec.${parsed.status}` : 'seo_rec.updated',
      resource: 'marketing_seo_recommendations',
      resourceId: id,
      req,
    });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-seo-recs-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingSeoRecommendation.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
