import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getOrCreateMarketingSettings } from '@/lib/marketing/automation';
import { runReadOnlySeoAudit } from '@/lib/marketing/crawler';
import {
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingSeoAudit } from '@/lib/models/marketing/MarketingSeoAudit';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

const runSchema = z.object({
  targetUrl: z.string().url().optional(),
  maxPages: z.number().int().min(1).max(25).optional(),
  checkBrokenLinks: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-seo-audit-list' });
  if (denied) return denied;
  try {
    const audits = await MarketingSeoAudit.find().sort({ createdAt: -1 }).limit(20).lean();
    return NextResponse.json({
      items: audits.map((a) => serializeDoc(a as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, {
    scope: 'mkt-seo-audit-run',
    limit: 6,
    windowMs: 60_000,
    requireCsrf: true,
  });
  if (denied) return denied;
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = runSchema.parse(body);
    const settings = await getOrCreateMarketingSettings();

    const targetUrl = parsed.targetUrl || settings.targetWebsiteUrl;
    const maxPages = parsed.maxPages ?? settings.maxCrawlPages ?? 12;
    const checkBrokenLinks = Boolean(parsed.checkBrokenLinks);

    const { audit, recommendations } = await runReadOnlySeoAudit({
      targetUrl,
      allowedDomains: settings.allowedAuditDomains,
      maxPages,
      checkBrokenLinks,
      triggeredBy: 'admin',
    });

    const savedAudit = await MarketingSeoAudit.create(audit);
    if (recommendations.length > 0) {
      await MarketingSeoRecommendation.insertMany(
        recommendations.map((r) => ({ ...r, auditId: savedAudit._id.toString() })),
      );
    }

    await writeMarketingAuditLog({
      action: 'seo_audit.completed',
      resource: 'marketing_seo_audits',
      resourceId: savedAudit._id.toString(),
      details: {
        targetUrl,
        pagesCrawled: savedAudit.pagesCrawled,
        healthScore: savedAudit.healthScore,
        recommendationsCreated: recommendations.length,
      },
      req,
    });

    return NextResponse.json(
      serializeDoc(savedAudit.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
