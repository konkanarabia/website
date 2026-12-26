import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  escapeRegex,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
  slugify,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';

const offerCreateSchema = z.object({
  title: z.string().min(2).max(180),
  category: z.enum([
    'holiday_package',
    'resort_stay',
    'pednecar_fleet',
    'festival_special',
    'honeymoon',
    'corporate_group',
    'dining_coastal',
    'visa_service',
    'weekend_getaway',
  ]),
  shortTagline: z.string().max(200).optional(),
  description: z.string().min(5).max(5000),
  price: z.number().min(0).max(10_000_000),
  originalPrice: z.number().min(0).max(10_000_000).optional(),
  currency: z.enum(['INR', 'AED', 'USD']).default('INR'),
  discountPercent: z.number().min(0).max(95).optional(),
  validFrom: z.string().min(4),
  validUntil: z.string().min(4),
  terms: z.string().max(2000).optional(),
  imageUrls: z.array(z.string().max(500)).max(10).optional(),
  targetDestination: z.string().max(120).optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(320).optional(),
  socialCaptions: z
    .object({
      instagram: z.string().optional(),
      facebook: z.string().optional(),
      linkedin: z.string().optional(),
      x: z.string().optional(),
    })
    .optional(),
  whatsappMessage: z.string().max(2000).optional(),
  posterContent: z
    .object({
      headline: z.string().optional(),
      subheadline: z.string().optional(),
      highlights: z.array(z.string()).max(8).optional(),
      cta: z.string().optional(),
      footerNote: z.string().optional(),
    })
    .optional(),
  status: z.enum(['draft', 'review', 'approved', 'archived']).optional(),
  scheduledDate: z.string().optional(),
  aiGenerated: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-offers-list' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(sp.get('limit') || '20', 10) || 20));
    const status = sp.get('status');
    const category = sp.get('category');
    const q = sp.get('q')?.trim();

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') filter.status = status;
    if (category && category !== 'all') filter.category = category;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { targetDestination: rx }];
    }

    const [items, total] = await Promise.all([
      MarketingOffer.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      MarketingOffer.countDocuments(filter),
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

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-offers-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const body = await req.json();
    const parsed = offerCreateSchema.parse(body);
    const status = parsed.status || 'draft';

    const doc = await MarketingOffer.create({
      ...parsed,
      slug: `${slugify(parsed.title)}-${Date.now().toString(36)}`,
      validFrom: new Date(parsed.validFrom),
      validUntil: new Date(parsed.validUntil),
      scheduledDate: parsed.scheduledDate ? new Date(parsed.scheduledDate) : undefined,
      terms: parsed.terms || 'Terms & conditions apply. Subject to availability.',
      imageUrls: parsed.imageUrls || [],
      status,
      approvedAt: status === 'approved' ? new Date() : undefined,
      aiGenerated: Boolean(parsed.aiGenerated),
      exportCount: 0,
    });

    await writeMarketingAuditLog({
      action: 'offer.created',
      resource: 'marketing_offers',
      resourceId: doc._id.toString(),
      details: { title: doc.title, status: doc.status },
      req,
    });

    return NextResponse.json(
      serializeDoc(doc.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
