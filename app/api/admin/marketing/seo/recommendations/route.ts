import { NextResponse, type NextRequest } from 'next/server';
import {
  escapeRegex,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-seo-recs-list' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(sp.get('limit') || '25', 10) || 25));
    const status = sp.get('status');
    const severity = sp.get('severity');
    const category = sp.get('category');
    const q = sp.get('q')?.trim();

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') filter.status = status;
    if (severity && severity !== 'all') filter.severity = severity;
    if (category && category !== 'all') filter.category = category;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ issue: rx }, { affectedUrl: rx }, { explanation: rx }];
    }

    const [items, total] = await Promise.all([
      MarketingSeoRecommendation.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      MarketingSeoRecommendation.countDocuments(filter),
    ]);

    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
