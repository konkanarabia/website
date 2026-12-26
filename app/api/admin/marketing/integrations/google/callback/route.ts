import { NextResponse, type NextRequest } from 'next/server';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import AdminSession from '@/lib/models/AdminSession';
import { clientIpFromHeaders, rateLimit } from '@/lib/rate-limit';
import {
  exchangeGoogleAuthCode,
  verifyOAuthStateCookie,
} from '@/lib/marketing/google';
import {
  encryptSecret,
  timingSafeEqualStr,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';

const OAUTH_STATE_COOKIE = 'ka_mkt_google_oauth_state';

/**
 * Returns a tiny 200 OK same-origin HTML bounce instead of a 302 so browsers
 * break the cross-site redirect chain from accounts.google.com and send the
 * Strict SameSite `admin_session` cookie on the destination page load.
 */
function sameOriginRedirectResponse(targetUrl: string, clearCookie = true): NextResponse {
  const safeHref = targetUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0;url=${safeHref}" />
  <title>Redirecting…</title>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem;text-align:center;">
  <p>Completing Google connection… <a href="${safeHref}">Click here if not redirected</a>.</p>
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</body>
</html>`;
  const res = new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
  if (clearCookie) {
    res.cookies.delete(OAUTH_STATE_COOKIE);
  }
  return res;
}

export async function GET(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MONGO_URI is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 },
    );
  }

  const ip = clientIpFromHeaders(req.headers);
  if (!rateLimit(`mkt-google-cb:${ip}`, 20, 60_000).allowed) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const sp = req.nextUrl.searchParams;
  const code = sp.get('code');
  const state = sp.get('state');
  const oauthErr = sp.get('error');

  // Verify HMAC-signed SameSite=Lax OAuth state cookie bound to the admin's active MongoDB session
  // (browsers withhold SameSite=Strict `admin_session` on cross-site redirects from accounts.google.com).
  const signedState = verifyOAuthStateCookie(req.cookies.get(OAUTH_STATE_COOKIE)?.value);
  if (!signedState) {
    return NextResponse.json(
      {
        error: 'OAuth session expired or invalid. Please return to Search Console and click Connect Google OAuth again.',
        code: 'UNAUTHORIZED',
      },
      { status: 401 },
    );
  }

  await dbConnect();
  const session = await AdminSession.findOne({ sidHash: signedState.sidHash }).lean<{
    expiresAt: Date;
  }>();
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return NextResponse.json(
      { error: 'Admin session expired or revoked. Please sign in again.', code: 'UNAUTHORIZED' },
      { status: 401 },
    );
  }

  const redirectPath = '/admin/marketing/search-console';
  const buildTarget = (key: 'oauth_connected' | 'oauth_error', value: string) =>
    `${redirectPath}?${new URLSearchParams({ [key]: value }).toString()}`;

  if (oauthErr) {
    return sameOriginRedirectResponse(buildTarget('oauth_error', oauthErr));
  }
  if (!code || !state || !timingSafeEqualStr(state, signedState.state)) {
    return sameOriginRedirectResponse(
      buildTarget('oauth_error', 'Invalid or expired OAuth state parameter.'),
    );
  }

  try {
    const tokens = await exchangeGoogleAuthCode(code);
    const tokenExpiry = new Date(Date.now() + tokens.expiresIn * 1000);
    const encryptedAccessToken = encryptSecret(tokens.accessToken);
    const encryptedRefreshToken = tokens.refreshToken
      ? encryptSecret(tokens.refreshToken)
      : undefined;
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

    return sameOriginRedirectResponse(buildTarget('oauth_connected', '1'));
  } catch (err) {
    return sameOriginRedirectResponse(
      buildTarget(
        'oauth_error',
        err instanceof Error ? err.message : 'OAuth exchange failed',
      ),
    );
  }
}
