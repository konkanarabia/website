import { NextResponse, type NextRequest } from 'next/server';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
} from '@/lib/marketing/security';
import { MarketingCompetitor } from '@/lib/models/marketing/MarketingCompetitor';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-competitors-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingCompetitor.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
