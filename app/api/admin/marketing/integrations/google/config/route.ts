import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

const schema = z.object({
  provider: z.enum(['google_search_console', 'google_analytics_4', 'google_business_profile']),
  siteUrl: z.string().max(240).optional(),
  propertyId: z.string().max(80).optional(),
  locationId: z.string().max(120).optional(),
});

export async function PATCH(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-google-oauth', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = schema.parse(await req.json());
    const doc = await MarketingIntegration.findOneAndUpdate(
      { provider: parsed.provider },
      {
        $set: {
          ...(parsed.siteUrl !== undefined ? { siteUrl: parsed.siteUrl.trim() } : {}),
          ...(parsed.propertyId !== undefined ? { propertyId: parsed.propertyId.trim() } : {}),
          ...(parsed.locationId !== undefined ? { locationId: parsed.locationId.trim() } : {}),
        },
      },
      { upsert: true, new: true },
    )
      .select('provider connected accountEmail siteUrl propertyId locationId')
      .lean();
    return NextResponse.json(doc);
  } catch (err) {
    return handleMarketingError(err);
  }
}
