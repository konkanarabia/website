import 'server-only';
import { cookies } from 'next/headers';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import dbConnect, { isMongoConfigured } from './mongodb';
import User, { type UserRole } from './models/User';
import UserSession from './models/UserSession';
import {
  PORTAL_SESSION_COOKIE,
  PORTAL_SESSION_TTL_MS,
  createPortalSessionToken,
  getPortalTokenSecret,
  hashPortalToken,
  newPortalSessionId,
  verifyPortalSessionToken,
} from './portal-session-token';

export class PortalUnauthorizedError extends Error {
  constructor(message = 'Authentication required') {
    super(message);
    this.name = 'PortalUnauthorizedError';
  }
}

export class PortalForbiddenError extends Error {
  constructor(message = 'Insufficient permissions for this portal resource') {
    super(message);
    this.name = 'PortalForbiddenError';
  }
}

export interface PortalSessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: string;
  phone?: string;
  city?: string;
  country?: string;
  department?: string;
  designation?: string;
  employeeCode?: string;
  preferredCurrency?: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const key = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${key}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

export async function startPortalSession(userId: string, role: UserRole): Promise<void> {
  const secret = getPortalTokenSecret();
  if (!secret) {
    throw new Error('PORTAL_TOKEN_SECRET / ADMIN_TOKEN_SECRET is required to issue sessions');
  }

  await dbConnect();
  const sid = newPortalSessionId();
  const expiresAt = Date.now() + PORTAL_SESSION_TTL_MS;

  await UserSession.create({
    sidHash: hashPortalToken(sid),
    userId,
    role,
    expiresAt: new Date(expiresAt),
  });

  const token = createPortalSessionToken(sid, userId, role, expiresAt, secret);
  const cookieStore = await cookies();
  cookieStore.set(PORTAL_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: PORTAL_SESSION_TTL_MS / 1000,
    path: '/',
  });
}

export async function endPortalSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_SESSION_COOKIE)?.value;
  const secret = getPortalTokenSecret();

  if (token && secret && isMongoConfigured()) {
    const verified = verifyPortalSessionToken(token, secret);
    if (verified) {
      try {
        await dbConnect();
        await UserSession.deleteOne({ sidHash: hashPortalToken(verified.sid) });
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  cookieStore.delete(PORTAL_SESSION_COOKIE);
}

export async function getCurrentPortalUser(): Promise<PortalSessionUser | null> {
  const secret = getPortalTokenSecret();
  if (!secret || !isMongoConfigured()) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_SESSION_COOKIE)?.value;
  const verified = verifyPortalSessionToken(token, secret);
  if (!verified) return null;

  try {
    await dbConnect();
    const session = await UserSession.findOne({
      sidHash: hashPortalToken(verified.sid),
      expiresAt: { $gt: new Date() },
    }).lean();
    if (!session) return null;

    const user: any = await User.findById(verified.uid).lean();
    if (!user || user.status !== 'active') return null;

    return {
      id: String(user._id),
      email: String(user.email),
      name: String(user.name),
      role: user.role as UserRole,
      status: String(user.status),
      phone: user.phone ? String(user.phone) : undefined,
      city: user.city ? String(user.city) : undefined,
      country: user.country ? String(user.country) : undefined,
      department: user.department ? String(user.department) : undefined,
      designation: user.designation ? String(user.designation) : undefined,
      employeeCode: user.employeeCode ? String(user.employeeCode) : undefined,
      preferredCurrency: user.preferredCurrency ? String(user.preferredCurrency) : 'INR',
    };
  } catch {
    return null;
  }
}

export async function requirePortalUser(): Promise<PortalSessionUser> {
  const user = await getCurrentPortalUser();
  if (!user) throw new PortalUnauthorizedError();
  return user;
}

export async function requireCustomerPortalUser(): Promise<PortalSessionUser> {
  const user = await getCurrentPortalUser();
  if (!user) throw new PortalUnauthorizedError();
  if (!['customer', 'admin'].includes(user.role)) {
    throw new PortalUnauthorizedError('Customer portal authentication required');
  }
  return user;
}

export async function requirePortalRoles(allowedRoles: UserRole[]): Promise<PortalSessionUser> {
  const user = await requirePortalUser();
  if (!allowedRoles.includes(user.role)) {
    throw new PortalForbiddenError();
  }
  return user;
}
