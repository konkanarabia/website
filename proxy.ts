import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, getAdminAuthConfig, verifySessionToken } from '@/lib/session-token';
import {
  PORTAL_SESSION_COOKIE,
  getPortalTokenSecret,
  verifyPortalSessionToken,
} from '@/lib/portal-session-token';
import { clientIpFromHeaders, rateLimit } from '@/lib/rate-limit';

const FORM_WINDOW_MS = 15 * 60 * 1000;
const FORM_MAX_REQUESTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_POSTS = 20;

const FORM_PATHS = new Set([
  '/api/contact',
  '/api/enquiry',
  '/api/franchise-enquiry',
  '/api/franchise-track',
  '/api/careers/apply',
  '/api/partner/register',
]);

const PORTAL_PUBLIC_PATHS = new Set([
  '/portal/login',
  '/portal/register',
  '/portal/forgot-password',
  '/portal/reset-password',
]);

const PARTNER_PUBLIC_PATHS = new Set(['/partner/login', '/partner/register']);

const EMPLOYEE_ROLES = new Set(['employee', 'manager', 'hr', 'admin']);
const PARTNER_ROLES = new Set(['partner', 'admin']);
const CUSTOMER_ROLES = new Set(['customer', 'admin']);

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const ip = clientIpFromHeaders(request.headers);

  if (path.startsWith('/admin')) {
    if (path === '/admin/login') {
      if (
        request.method === 'POST' &&
        !rateLimit(`login-page:${ip}`, LOGIN_MAX_POSTS, LOGIN_WINDOW_MS).allowed
      ) {
        return new NextResponse('Too many login attempts. Please wait and try again.', { status: 429 });
      }
      return NextResponse.next();
    }
    const config = getAdminAuthConfig();
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!config || !verifySessionToken(token, config.secret)) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    return NextResponse.next();
  }

  if (path.startsWith('/api/portal/auth')) {
    if (
      request.method === 'POST' &&
      !rateLimit(`portal-auth:${ip}`, LOGIN_MAX_POSTS, LOGIN_WINDOW_MS).allowed
    ) {
      return NextResponse.json(
        { success: false, error: 'Too many authentication attempts. Please wait and retry.' },
        { status: 429 },
      );
    }
    return NextResponse.next();
  }

  // Protected Portal Workspaces (Edge guard; Page/API handlers also verify DB session)
  if (path.startsWith('/portal') && !PORTAL_PUBLIC_PATHS.has(path)) {
    const secret = getPortalTokenSecret();
    const token = request.cookies.get(PORTAL_SESSION_COOKIE)?.value;
    const verified = secret ? verifyPortalSessionToken(token, secret) : null;
    if (!verified || !CUSTOMER_ROLES.has(verified.role)) {
      return NextResponse.redirect(new URL('/portal/login', request.url));
    }
    return NextResponse.next();
  }

  if (path.startsWith('/employee') && path !== '/employee/login') {
    const secret = getPortalTokenSecret();
    const token = request.cookies.get(PORTAL_SESSION_COOKIE)?.value;
    const verified = secret ? verifyPortalSessionToken(token, secret) : null;
    if (!verified || !EMPLOYEE_ROLES.has(verified.role)) {
      return NextResponse.redirect(new URL('/employee/login', request.url));
    }
    return NextResponse.next();
  }

  if (path.startsWith('/partner') && !PARTNER_PUBLIC_PATHS.has(path)) {
    const secret = getPortalTokenSecret();
    const token = request.cookies.get(PORTAL_SESSION_COOKIE)?.value;
    const verified = secret ? verifyPortalSessionToken(token, secret) : null;
    if (!verified || !PARTNER_ROLES.has(verified.role)) {
      return NextResponse.redirect(new URL('/partner/login', request.url));
    }
    return NextResponse.next();
  }

  if (!FORM_PATHS.has(path)) {
    return NextResponse.next();
  }
  if (!rateLimit(`form:${ip}`, FORM_MAX_REQUESTS, FORM_WINDOW_MS).allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before submitting again.' },
      { status: 429 },
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/contact',
    '/api/enquiry',
    '/api/franchise-enquiry',
    '/api/franchise-track',
    '/api/careers/apply',
    '/api/partner/register',
    '/api/portal/auth/:path*',
    '/admin/:path*',
    '/portal/:path*',
    '/employee/:path*',
    '/partner/:path*',
  ],
};
