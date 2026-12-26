import { NextResponse, type NextRequest } from 'next/server';
import { getMarketingReadiness } from '@/lib/marketing/env';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

export async function GET(req: NextRequest) {
  const readiness = getMarketingReadiness();
  if (!readiness.mongodbConfigured) {
    return NextResponse.json({ readiness, integrations: [] });
  }
  const denied = await guardMarketingApi(req, { scope: 'mkt-integrations' });
  if (denied) return denied;
  try {
    const docs = await MarketingIntegration.find()
      .select('provider connected accountEmail propertyId siteUrl locationId scopes lastSyncedAt lastError updatedAt')
      .lean();
    return NextResponse.json({
      readiness,
      integrations: docs.map((d) => ({ ...d, id: d._id.toString() })),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
