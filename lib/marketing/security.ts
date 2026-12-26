import crypto from 'node:crypto';
import net from 'node:net';
import mongoose from 'mongoose';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireAdmin, UnauthorizedError } from '@/lib/auth';
import dbConnect, { isMongoConfigured } from '@/lib/mongodb';
import { clientIpFromHeaders, rateLimit } from '@/lib/rate-limit';
import { MarketingAuditLog } from '@/lib/models/marketing/MarketingAuditLog';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
]);

function isPrivateIpv4(ip: string): boolean {
  const octets = ip.split('.').map(Number);
  if (octets.length !== 4 || octets.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return a >= 224;
}

function isPrivateIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::') return true;
  if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) return true;
  if (lower.startsWith('::ffff:')) return isPrivateIpv4(lower.slice(7));
  return false;
}

export function normalizeHostname(host: string): string {
  return host.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
}

export function assertSafePublicUrl(rawUrl: string, allowedHosts?: string[]): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http:// and https:// URLs are permitted.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not permitted.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.local')) {
    throw new Error('Local or internal hostnames are blocked for security.');
  }
  const ipVer = net.isIP(hostname);
  if (ipVer === 4 && isPrivateIpv4(hostname)) {
    throw new Error('Private or loopback IPv4 addresses are blocked.');
  }
  if (ipVer === 6 && isPrivateIpv6(hostname)) {
    throw new Error('Private or loopback IPv6 addresses are blocked.');
  }
  if (allowedHosts && allowedHosts.length > 0) {
    const norm = normalizeHostname(hostname);
    const allowed = allowedHosts.some((h) => {
      const target = normalizeHostname(h);
      return norm === target || norm.endsWith(`.${target}`);
    });
    if (!allowed) {
      throw new Error(`Domain "${hostname}" is not in the allowed read-only audit domains list.`);
    }
  }
  return parsed;
}

export function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const guarded = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  // Prepend UTF-8 BOM so Microsoft Excel preserves en-dashes, rupee symbols, etc.
  return '\uFEFF' + [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\r\n');
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function safeJsonLdString(data: unknown): string {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

export function escapeRegex(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function getEncryptionKey(): Buffer {
  const secret = process.env.ADMIN_TOKEN_SECRET?.trim() || '';
  if (secret.length < 16) {
    throw new Error('ADMIN_TOKEN_SECRET must be set (16+ chars) to encrypt Google OAuth tokens.');
  }
  return crypto.createHash('sha256').update(`ka-mkt-oauth-v1:${secret}`).digest();
}

export function encryptSecret(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64url')}:${tag.toString('base64url')}:${encrypted.toString('base64url')}`;
}

export function decryptSecret(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Invalid encrypted token format.');
  }
  const key = getEncryptionKey();
  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const data = Buffer.from(parts[3], 'base64url');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

export function serializeDoc<T extends Record<string, unknown>>(doc: T): T & { id: string } {
  const { _id, __v, ...rest } = doc as T & { _id?: { toString(): string }; __v?: unknown };
  void __v;
  return {
    ...(rest as T),
    id: _id ? _id.toString() : '',
  };
}

export async function guardMarketingApi(
  req: NextRequest,
  options?: { scope?: string; limit?: number; windowMs?: number; requireCsrf?: boolean },
): Promise<NextResponse | null> {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MONGO_URI is not configured in environment variables.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 },
    );
  }
  if (options?.requireCsrf && !isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Cross-origin request rejected.', code: 'CSRF_REJECTED' },
      { status: 403 },
    );
  }
  const ip = clientIpFromHeaders(req.headers);
  const scope = options?.scope || 'mkt-api';
  const rl = rateLimit(`${scope}:${ip}`, options?.limit ?? 100, options?.windowMs ?? 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down and try again.', code: 'RATE_LIMITED' },
      { status: 429 },
    );
  }
  try {
    await requireAdmin();
    await dbConnect();
    return null;
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json(
        { error: 'Admin authentication required.', code: 'UNAUTHORIZED' },
        { status: 401 },
      );
    }
    throw err;
  }
}

export async function writeMarketingAuditLog(params: {
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  req?: NextRequest;
}) {
  if (!isMongoConfigured()) return;
  try {
    await dbConnect();
    await MarketingAuditLog.create({
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      details: params.details,
      ip: params.req ? clientIpFromHeaders(params.req.headers) : undefined,
    });
  } catch {
    // Non-fatal
  }
}

export class GeminiNotConfiguredError extends Error {
  constructor(msg = 'GEMINI_API_KEY is not configured. Set it in .env to enable AI generation.') {
    super(msg);
    this.name = 'GeminiNotConfiguredError';
  }
}

export function handleMarketingError(err: unknown): NextResponse {
  if (err instanceof UnauthorizedError) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }
  if (err instanceof GeminiNotConfiguredError) {
    return NextResponse.json(
      { error: err.message, code: 'GEMINI_NOT_CONFIGURED' },
      { status: 503 },
    );
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      { error: 'Validation failed.', code: 'VALIDATION_ERROR', issues: err.issues },
      { status: 400 },
    );
  }
  const isDup =
    typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000;
  if (isDup) {
    return NextResponse.json(
      { error: 'A record with that unique value already exists.', code: 'DUPLICATE_KEY' },
      { status: 409 },
    );
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  console.error('[Marketing API Error]', message);
  return NextResponse.json({ error: message, code: 'INTERNAL_ERROR' }, { status: 500 });
}
