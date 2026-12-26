import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getMarketingEnv, getMarketingReadiness } from '@/lib/marketing/env';
import {
  assertSafePublicUrl,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingPageSpeedRun } from '@/lib/models/marketing/MarketingPageSpeedRun';

const runSchema = z.object({
  url: z.string().url().optional(),
  strategy: z.enum(['mobile', 'desktop']).default('mobile'),
});

export async function GET(req: NextRequest) {
  const readiness = getMarketingReadiness();
  if (!readiness.mongodbConfigured) {
    return NextResponse.json({ readiness, items: [] });
  }
  const denied = await guardMarketingApi(req, { scope: 'mkt-psi-list' });
  if (denied) return denied;
  try {
    const items = await MarketingPageSpeedRun.find().sort({ fetchedAt: -1 }).limit(20).lean();
    return NextResponse.json({
      readiness,
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-psi-run', limit: 8, requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = runSchema.parse(await req.json().catch(() => ({})));
    const env = getMarketingEnv();
    const targetUrl = assertSafePublicUrl(parsed.url || env.targetUrl).toString();

    const params = new URLSearchParams({
      url: targetUrl,
      strategy: parsed.strategy,
    });
    ['performance', 'accessibility', 'best-practices', 'seo'].forEach((c) =>
      params.append('category', c),
    );
    if (env.googlePageSpeedApiKey.trim()) {
      params.set('key', env.googlePageSpeedApiKey.trim());
    }

    const res = await fetch(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
      { cache: 'no-store' },
    );

    if (!res.ok) {
      const errText = (await res.text()).slice(0, 300);
      return NextResponse.json(
        {
          error: `PageSpeed Insights API returned HTTP ${res.status}. ${
            !env.googlePageSpeedApiKey
              ? 'Tip: configure GOOGLE_PAGESPEED_API_KEY in .env to avoid anonymous quota limits.'
              : ''
          } Details: ${errText}`,
        },
        { status: 502 },
      );
    }

    const json = (await res.json()) as {
      lighthouseResult?: {
        categories?: Record<string, { score?: number }>;
        audits?: Record<string, { title?: string; displayValue?: string; score?: number; details?: { type?: string } }>;
      };
    };

    const cats = json.lighthouseResult?.categories ?? {};
    const audits = json.lighthouseResult?.audits ?? {};
    const pct = (key: string) => Math.round((cats[key]?.score ?? 0) * 100);

    const opportunities = Object.values(audits)
      .filter((a) => a.details?.type === 'opportunity' && (a.score ?? 1) < 0.9 && a.title)
      .slice(0, 6)
      .map((a) => ({ title: a.title!, displayValue: a.displayValue }));

    const saved = await MarketingPageSpeedRun.create({
      url: targetUrl,
      strategy: parsed.strategy,
      performanceScore: pct('performance'),
      accessibilityScore: pct('accessibility'),
      bestPracticesScore: pct('best-practices'),
      seoScore: pct('seo'),
      coreWebVitals: {
        lcp: audits['largest-contentful-paint']?.displayValue || '—',
        cls: audits['cumulative-layout-shift']?.displayValue || '—',
        inp: audits['interaction-to-next-paint']?.displayValue || undefined,
        fcp: audits['first-contentful-paint']?.displayValue || '—',
        ttfb: audits['server-response-time']?.displayValue || undefined,
        si: audits['speed-index']?.displayValue || undefined,
      },
      opportunities,
      fetchedAt: new Date(),
    });

    return NextResponse.json(
      serializeDoc(saved.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
