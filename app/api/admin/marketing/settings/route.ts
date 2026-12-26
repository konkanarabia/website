import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getOrCreateMarketingSettings } from '@/lib/marketing/automation';
import { getMarketingReadiness } from '@/lib/marketing/env';
import {
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingAuditLog } from '@/lib/models/marketing/MarketingAuditLog';
import { MarketingSettings } from '@/lib/models/marketing/MarketingSettings';

const updateSchema = z.object({
  targetWebsiteUrl: z.string().url().optional(),
  allowedAuditDomains: z.array(z.string().min(3).max(120)).max(10).optional(),
  brandName: z.string().min(2).max(160).optional(),
  tagline: z.string().max(240).optional(),
  primaryEmail: z.string().max(160).optional(),
  primaryPhone: z.string().max(40).optional(),
  whatsappNumber: z.string().max(24).optional(),
  defaultCurrency: z.enum(['INR', 'AED', 'USD']).optional(),
  defaultTheme: z.enum(['light', 'dark']).optional(),
  maxCrawlPages: z.number().int().min(1).max(25).optional(),
  gbpChecklist: z
    .array(
      z.object({
        id: z.string(),
        category: z.string(),
        label: z.string(),
        completed: z.boolean(),
        notes: z.string().optional(),
      }),
    )
    .optional(),
  offices: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        businessName: z.string(),
        streetAddress: z.string(),
        city: z.string(),
        region: z.string(),
        postalCode: z.string(),
        country: z.string(),
        phone: z.string(),
        email: z.string(),
        hours: z.string(),
        verifiedOnSite: z.boolean(),
      }),
    )
    .optional(),
});

export async function GET(req: NextRequest) {
  const readiness = getMarketingReadiness();
  if (!readiness.mongodbConfigured) {
    return NextResponse.json({ readiness, settings: null, auditLogs: [] });
  }
  const denied = await guardMarketingApi(req, { scope: 'mkt-settings' });
  if (denied) return denied;
  try {
    const [settings, auditLogs] = await Promise.all([
      getOrCreateMarketingSettings(),
      MarketingAuditLog.find().sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    return NextResponse.json({
      readiness,
      settings: serializeDoc(settings as unknown as Record<string, unknown>),
      auditLogs: auditLogs.map((l) => serializeDoc(l as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function PATCH(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-settings-write', requireCsrf: true });
  if (denied) return denied;
  try {
    await getOrCreateMarketingSettings();
    const parsed = updateSchema.parse(await req.json());
    const updated = await MarketingSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: parsed },
      { new: true },
    ).lean();
    await writeMarketingAuditLog({
      action: 'settings.updated',
      resource: 'marketing_settings',
      details: { fields: Object.keys(parsed) },
      req,
    });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}
