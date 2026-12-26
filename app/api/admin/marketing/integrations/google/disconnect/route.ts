import { NextResponse, type NextRequest } from 'next/server';
import { guardMarketingApi, handleMarketingError, writeMarketingAuditLog } from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-google-oauth', requireCsrf: true });
  if (denied) return denied;
  try {
    await MarketingIntegration.updateMany(
      {},
      {
        $set: { connected: false },
        $unset: {
          encryptedAccessToken: 1,
          encryptedRefreshToken: 1,
          tokenExpiry: 1,
        },
      },
    );
    await writeMarketingAuditLog({
      action: 'google_oauth.disconnected',
      resource: 'marketing_integrations',
      req,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
