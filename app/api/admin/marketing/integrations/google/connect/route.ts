import { NextResponse, type NextRequest } from 'next/server';
import { buildGoogleAuthUrl, createOAuthState, isGoogleOAuthConfigured } from '@/lib/marketing/google';
import { guardMarketingApi } from '@/lib/marketing/security';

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

  const state = createOAuthState();
  const res = NextResponse.redirect(buildGoogleAuthUrl(state));
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });
  return res;
}
