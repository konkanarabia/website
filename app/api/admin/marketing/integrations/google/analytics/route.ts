import { NextResponse, type NextRequest } from 'next/server';
import { getMarketingReadiness } from '@/lib/marketing/env';
import { fetchGa4Metrics } from '@/lib/marketing/google';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

export async function GET(req: NextRequest) {
  const readiness = getMarketingReadiness();
  const denied = await guardMarketingApi(req, { scope: 'mkt-ga4' });
  if (denied) return denied;
  try {
    const days = Math.min(90, Math.max(7, Number.parseInt(req.nextUrl.searchParams.get('days') || '28', 10) || 28));
    const doc = await MarketingIntegration.findOne({ provider: 'google_analytics_4' })
      .select('connected accountEmail propertyId lastSyncedAt lastError')
      .lean();
    if (!doc?.connected) {
      return NextResponse.json({ connected: false, readiness, integration: doc ?? null, data: null });
    }
    let data = null;
    let syncError: string | undefined;
    try {
      data = await fetchGa4Metrics(days);
    } catch (syncErr) {
      syncError = syncErr instanceof Error ? syncErr.message : 'Unable to fetch GA4 metrics.';
    }
    return NextResponse.json({ connected: true, readiness, integration: doc, data, syncError });
  } catch (err) {
    return handleMarketingError(err);
  }
}
