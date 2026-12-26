import { NextResponse, type NextRequest } from 'next/server';
import { exchangeGoogleAuthCode } from '@/lib/marketing/google';
import {
  encryptSecret,
  guardMarketingApi,
  timingSafeEqualStr,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

const OAUTH_STATE_COOKIE = 'ka_mkt_google_oauth_state';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-google-oauth' });
  if (denied) return denied;

  const sp = req.nextUrl.searchParams;
  const code = sp.get('code');
  const state = sp.get('state');
  const oauthErr = sp.get('error');
  const savedState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;

  const redirectBase = new URL('/admin/marketing/search-console', req.url);

  if (oauthErr) {
    redirectBase.searchParams.set('oauth_error', oauthErr);
    return NextResponse.redirect(redirectBase);
  }
  if (!code || !state || !savedState || !timingSafeEqualStr(state, savedState)) {
    redirectBase.searchParams.set('oauth_error', 'Invalid or expired OAuth state parameter.');
    return NextResponse.redirect(redirectBase);
  }

  try {
    const tokens = await exchangeGoogleAuthCode(code);
    const tokenExpiry = new Date(Date.now() + tokens.expiresIn * 1000);
    const encryptedAccessToken = encryptSecret(tokens.accessToken);
    const encryptedRefreshToken = tokens.refreshToken ? encryptSecret(tokens.refreshToken) : undefined;
    const scopes = tokens.scope ? tokens.scope.split(' ').filter(Boolean) : [];

    const providers = [
      'google_search_console',
      'google_analytics_4',
      'google_business_profile',
    ] as const;

    await Promise.all(
      providers.map((provider) =>
        MarketingIntegration.findOneAndUpdate(
          { provider },
          {
            $set: {
              connected: true,
              accountEmail: tokens.email,
              scopes,
              encryptedAccessToken,
              ...(encryptedRefreshToken ? { encryptedRefreshToken } : {}),
              tokenExpiry,
              lastSyncedAt: new Date(),
              lastError: undefined,
            },
          },
          { upsert: true },
        ),
      ),
    );

    await writeMarketingAuditLog({
      action: 'google_oauth.connected',
      resource: 'marketing_integrations',
      details: { email: tokens.email },
      req,
    });

    redirectBase.searchParams.set('oauth_connected', '1');
    const res = NextResponse.redirect(redirectBase);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  } catch (err) {
    redirectBase.searchParams.set(
      'oauth_error',
      err instanceof Error ? err.message : 'OAuth exchange failed',
    );
    const res = NextResponse.redirect(redirectBase);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  }
}
