import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  escapeRegex,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';

const createSchema = z.object({
  platform: z.enum(['instagram', 'facebook', 'linkedin', 'x', 'whatsapp']),
  campaignType: z
    .enum([
      'daily_promo',
      'offer_announcement',
      'festival',
      'holiday_package',
      'hospitality',
      'fleet_pednecar',
      'travel_tip',
    ])
    .default('daily_promo'),
  campaignName: z.string().max(120).default('General Campaign'),
  title: z.string().min(2).max(160),
  caption: z.string().min(5).max(4000),
  hashtags: z.array(z.string()).default([]),
  cta: z.string().max(300).default(''),
  scheduledDate: z.string().optional(),
  status: z.enum(['draft', 'review', 'approved', 'archived']).default('draft'),
  aiGenerated: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-social-list' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const platform = sp.get('platform');
    const status = sp.get('status');
    const q = sp.get('q')?.trim();
    const filter: Record<string, unknown> = {};
    if (platform && platform !== 'all') filter.platform = platform;
    if (status && status !== 'all') filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { caption: rx }, { campaignName: rx }];
    }
    const items = await MarketingSocialPost.find(filter).sort({ createdAt: -1 }).limit(150).lean();
    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-social-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const doc = await MarketingSocialPost.create({
      ...parsed,
      scheduledDate: parsed.scheduledDate ? new Date(parsed.scheduledDate) : undefined,
      approvedAt: parsed.status === 'approved' ? new Date() : undefined,
    });
    return NextResponse.json(
      serializeDoc(doc.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
