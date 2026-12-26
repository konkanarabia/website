import { NextResponse, type NextRequest } from 'next/server';
import {
  buildGoogleAuthUrl,
  createOAuthState,
  isGoogleOAuthConfigured,
  signOAuthStateCookie,
} from '@/lib/marketing/google';
import { guardMarketingApi } from '@/lib/marketing/security';
import {
  SESSION_COOKIE,
  getAdminAuthConfig,
  hashSessionId,
  verifySessionToken,
} from '@/lib/session-token';

export const OAUTH_STATE_COOKIE = 'ka_mkt_google_oauth_state';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-google-oauth' });
  if (denied) return denied;

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          'Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, and ADMIN_TOKEN_SECRET in .env.',
        code: 'OAUTH_NOT_CONFIGURED',
      },
      { status: 503 },
    );
  }

  const config = getAdminAuthConfig();
  const sessionToken = req.cookies.get(SESSION_COOKIE)?.value;
  const verified = config ? verifySessionToken(sessionToken, config.secret) : null;
  if (!verified) {
    return NextResponse.json(
      { error: 'Admin authentication required.', code: 'UNAUTHORIZED' },
      { status: 401 },
    );
  }

  const state = createOAuthState();
  const signedCookie = signOAuthStateCookie(state, hashSessionId(verified.sid));

  const res = NextResponse.redirect(buildGoogleAuthUrl(state));
  res.cookies.set(OAUTH_STATE_COOKIE, signedCookie, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });
  return res;
}
