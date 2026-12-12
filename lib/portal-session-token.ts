/**
 * Edge-safe session token helpers for Customer, Employee, and Partner portals.
 * Mirrors lib/session-token.ts so proxy.ts middleware can verify token signatures
 * without importing Mongoose.
 *
 * Token format: `<sid>.<uid>.<role>.<expiresAtMs>.<hmac>`
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { UserRole } from './models/User';

export const PORTAL_SESSION_COOKIE = 'ka_portal_session';
export const PORTAL_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const VALID_ROLES = new Set<string>([
  'customer',
  'employee',
  'manager',
  'hr',
  'partner',
  'admin',
]);

export function getPortalTokenSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.PORTAL_TOKEN_SECRET || env.ADMIN_TOKEN_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a, 'utf8').digest();
  const hb = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(ha, hb) && a.length === b.length;
}

export function newPortalSessionId(): string {
  return randomBytes(32).toString('base64url');
}

export function hashPortalToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createPortalSessionToken(
  sid: string,
  uid: string,
  role: UserRole,
  expiresAt: number,
  secret: string,
): string {
  const payload = `${sid}.${uid}.${role}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export interface VerifiedPortalToken {
  sid: string;
  uid: string;
  role: UserRole;
  expiresAt: number;
}

export function verifyPortalSessionToken(
  token: string | undefined | null,
  secret: string,
  now: number = Date.now(),
): VerifiedPortalToken | null {
  if (!token || typeof token !== 'string' || token.length > 640) return null;
  const parts = token.split('.');
  if (parts.length !== 5) return null;

  const [sid, uid, role, expRaw, sig] = parts;
  if (!sid || !uid || !VALID_ROLES.has(role) || !sig || !/^\d{1,16}$/.test(expRaw)) {
    return null;
  }

  const expected = sign(`${sid}.${uid}.${role}.${expRaw}`, secret);
  if (!safeEqual(sig, expected)) return null;

  const expiresAt = Number(expRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return null;

  return { sid, uid, role: role as UserRole, expiresAt };
}
