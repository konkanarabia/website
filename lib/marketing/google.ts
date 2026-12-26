import crypto from 'node:crypto';
import dbConnect from '@/lib/mongodb';
import {
  MarketingIntegration,
  type GoogleProvider,
} from '@/lib/models/marketing/MarketingIntegration';
import { getMarketingEnv } from './env';
import { decryptSecret, encryptSecret } from './security';

export const GOOGLE_OAUTH_SCOPES = [
  'openid',
  'email',
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/business.manage',
];

export function isGoogleOAuthConfigured(): boolean {
  const env = getMarketingEnv();
  return Boolean(
    env.googleClientId.trim() &&
      env.googleClientSecret.trim() &&
      env.googleRedirectUri.trim() &&
      env.adminTokenSecret.trim().length >= 16,
  );
}

export function createOAuthState(): string {
  return crypto.randomBytes(24).toString('base64url');
}

function oauthHmacKey(): Buffer {
  const secret = getMarketingEnv().adminTokenSecret.trim();
  if (secret.length < 16) {
    throw new Error('ADMIN_TOKEN_SECRET must be set (16+ chars) to sign OAuth state.');
  }
  return crypto.createHash('sha256').update(`ka-mkt-oauth-state-v1:${secret}`).digest();
}

export function signOAuthStateCookie(state: string, sidHash: string, ttlMs = 600_000): string {
  const payload = Buffer.from(
    JSON.stringify({ state, sidHash, exp: Date.now() + ttlMs }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', oauthHmacKey()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyOAuthStateCookie(
  rawCookie: string | undefined,
): { state: string; sidHash: string } | null {
  if (!rawCookie) return null;
  const dot = rawCookie.indexOf('.');
  if (dot <= 0) return null;
  const payload = rawCookie.slice(0, dot);
  const sig = rawCookie.slice(dot + 1);
  if (!payload || !sig) return null;

  try {
    const expected = crypto.createHmac('sha256', oauthHmacKey()).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      state?: string;
      sidHash?: string;
      exp?: number;
    };
    if (
      typeof decoded.state !== 'string' ||
      typeof decoded.sidHash !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp <= Date.now()
    ) {
      return null;
    }
    return { state: decoded.state, sidHash: decoded.sidHash };
  } catch {
    return null;
  }
}

export function buildGoogleAuthUrl(state: string): string {
  const env = getMarketingEnv();
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    scope: GOOGLE_OAUTH_SCOPES.join(' '),
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleAuthCode(code: string) {
  const env = getMarketingEnv();
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: env.googleRedirectUri,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) {
    throw new Error(`Google token exchange failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };
  let email: string | undefined;
  try {
    const infoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${data.access_token}` },
    });
    if (infoRes.ok) {
      email = ((await infoRes.json()) as { email?: string }).email;
    }
  } catch {
    // non-fatal
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in ?? 3600,
    scope: data.scope ?? '',
    email,
  };
}

export async function getValidGoogleAccessToken(provider: GoogleProvider) {
  await dbConnect();
  const doc = await MarketingIntegration.findOne({ provider, connected: true });
  if (!doc || !doc.encryptedAccessToken) return null;

  const isExpired = !doc.tokenExpiry || doc.tokenExpiry.getTime() < Date.now() + 60_000;
  if (!isExpired) {
    return {
      token: decryptSecret(doc.encryptedAccessToken),
      siteUrl: doc.siteUrl,
      propertyId: doc.propertyId,
    };
  }
  if (!doc.encryptedRefreshToken) return null;

  const env = getMarketingEnv();
  const refreshToken = decryptSecret(doc.encryptedRefreshToken);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    await MarketingIntegration.updateOne(
      { provider },
      { $set: { lastError: 'Token refresh failed. Please reconnect Google OAuth.' } },
    );
    return null;
  }
  const refreshed = (await res.json()) as { access_token: string; expires_in?: number };
  await MarketingIntegration.updateOne(
    { provider },
    {
      $set: {
        encryptedAccessToken: encryptSecret(refreshed.access_token),
        tokenExpiry: new Date(Date.now() + (refreshed.expires_in ?? 3600) * 1000),
        lastError: undefined,
      },
    },
  );
  return { token: refreshed.access_token, siteUrl: doc.siteUrl, propertyId: doc.propertyId };
}

export async function fetchSearchConsoleMetrics(days = 28) {
  const auth = await getValidGoogleAccessToken('google_search_console');
  if (!auth) return null;
  const env = getMarketingEnv();
  const siteUrl = auth.siteUrl || env.googleGscSiteUrl;
  if (!siteUrl) {
    throw new Error(
      'Search Console OAuth is connected, but no verified Site URL is saved yet. Configure it below or via GOOGLE_GSC_SITE_URL.',
    );
  }
  const end = new Date();
  end.setDate(end.getDate() - 2);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    siteUrl,
  )}/searchAnalytics/query`;
  const callGsc = async (dimensions: string[], rowLimit = 25) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate: fmt(start), endDate: fmt(end), dimensions, rowLimit }),
    });
    if (!res.ok) {
      throw new Error(`Search Console API error (${res.status}): ${(await res.text()).slice(0, 200)}`);
    }
    return (await res.json()) as {
      rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[];
    };
  };

  const [byDate, byQuery, byPage] = await Promise.all([
    callGsc(['date'], 90),
    callGsc(['query'], 25),
    callGsc(['page'], 20),
  ]);

  const dateRows = byDate.rows ?? [];
  const totalClicks = dateRows.reduce((a, r) => a + r.clicks, 0);
  const totalImpressions = dateRows.reduce((a, r) => a + r.impressions, 0);
  const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const avgPosition =
    dateRows.length > 0 ? dateRows.reduce((a, r) => a + r.position, 0) / dateRows.length : 0;

  return {
    siteUrl,
    range: { start: fmt(start), end: fmt(end) },
    totals: {
      clicks: totalClicks,
      impressions: totalImpressions,
      ctr: Number((avgCtr * 100).toFixed(2)),
      position: Number(avgPosition.toFixed(1)),
    },
    daily: dateRows.map((r) => ({
      date: r.keys[0],
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: Number((r.ctr * 100).toFixed(2)),
      position: Number(r.position.toFixed(1)),
    })),
    queries: (byQuery.rows ?? []).map((r) => ({
      query: r.keys[0],
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: Number((r.ctr * 100).toFixed(2)),
      position: Number(r.position.toFixed(1)),
    })),
    pages: (byPage.rows ?? []).map((r) => ({
      page: r.keys[0],
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: Number((r.ctr * 100).toFixed(2)),
      position: Number(r.position.toFixed(1)),
    })),
  };
}

export async function fetchGa4Metrics(days = 28) {
  const auth = await getValidGoogleAccessToken('google_analytics_4');
  if (!auth) return null;
  const env = getMarketingEnv();
  const propertyId = (auth.propertyId || env.googleGa4PropertyId).replace(/^properties\//, '');
  if (!propertyId) {
    throw new Error(
      'Google Analytics 4 OAuth is connected, but no Property ID is saved yet. Configure it below or via GOOGLE_GA4_PROPERTY_ID.',
    );
  }
  const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
    propertyId,
  )}:runReport`;
  const callGa4 = async (body: Record<string, unknown>) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`GA4 Data API error (${res.status}): ${(await res.text()).slice(0, 200)}`);
    }
    return (await res.json()) as {
      rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[];
    };
  };
  const dateRanges = [{ startDate: `${days}daysAgo`, endDate: 'yesterday' }];
  const [byDate, byPage, byChannel] = await Promise.all([
    callGa4({
      dateRanges,
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'sessions' }, { name: 'totalUsers' }, { name: 'screenPageViews' }],
      orderBys: [{ dimension: { dimensionName: 'date' } }],
    }),
    callGa4({
      dateRanges,
      dimensions: [{ name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'sessions' }, { name: 'bounceRate' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      limit: 15,
    }),
    callGa4({
      dateRanges,
      dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }, { name: 'totalUsers' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
      limit: 10,
    }),
  ]);

  const daily = (byDate.rows ?? []).map((r) => ({
    date: r.dimensionValues[0].value,
    sessions: Number(r.metricValues[0].value),
    users: Number(r.metricValues[1].value),
    pageViews: Number(r.metricValues[2].value),
  }));
  const totals = daily.reduce(
    (acc, r) => ({
      sessions: acc.sessions + r.sessions,
      users: acc.users + r.users,
      pageViews: acc.pageViews + r.pageViews,
    }),
    { sessions: 0, users: 0, pageViews: 0 },
  );
  const channels = (byChannel.rows ?? []).map((r) => ({
    channel: r.dimensionValues[0].value,
    sessions: Number(r.metricValues[0].value),
    users: Number(r.metricValues[1].value),
  }));
  const organicSessions =
    channels.find((c) => c.channel.toLowerCase().includes('organic'))?.sessions ?? 0;

  return {
    propertyId,
    days,
    totals: { ...totals, organicSessions },
    daily,
    topPages: (byPage.rows ?? []).map((r) => ({
      pagePath: r.dimensionValues[0].value,
      pageViews: Number(r.metricValues[0].value),
      sessions: Number(r.metricValues[1].value),
      bounceRate: Number((Number(r.metricValues[2].value) * 100).toFixed(1)),
    })),
    channels,
  };
}
