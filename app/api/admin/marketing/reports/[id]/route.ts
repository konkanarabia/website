import { NextResponse, type NextRequest } from 'next/server';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
} from '@/lib/marketing/security';
import { MarketingReport } from '@/lib/models/marketing/MarketingReport';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-reports-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingReport.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
