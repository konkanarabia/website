import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';

const offerUpdateSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  category: z
    .enum([
      'holiday_package',
      'resort_stay',
      'pednecar_fleet',
      'festival_special',
      'honeymoon',
      'corporate_group',
      'dining_coastal',
      'visa_service',
      'weekend_getaway',
    ])
    .optional(),
  shortTagline: z.string().max(200).optional(),
  description: z.string().min(5).max(5000).optional(),
  price: z.number().min(0).max(10_000_000).optional(),
  originalPrice: z.number().min(0).max(10_000_000).optional(),
  currency: z.enum(['INR', 'AED', 'USD']).optional(),
  discountPercent: z.number().min(0).max(95).optional(),
  validFrom: z.string().optional(),
  validUntil: z.string().optional(),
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
  scheduledDate: z.string().nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-offers-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid offer ID.' }, { status: 400 });
    }
    const body = await req.json();
    const parsed = offerUpdateSchema.parse(body);

    const update: Record<string, unknown> = { ...parsed };
    if (parsed.validFrom) update.validFrom = new Date(parsed.validFrom);
    if (parsed.validUntil) update.validUntil = new Date(parsed.validUntil);
    if (parsed.scheduledDate === null) update.scheduledDate = undefined;
    else if (parsed.scheduledDate) update.scheduledDate = new Date(parsed.scheduledDate);
    if (parsed.status === 'approved') update.approvedAt = new Date();

    const updated = await MarketingOffer.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Offer not found.' }, { status: 404 });
    }

    await writeMarketingAuditLog({
      action: parsed.status ? `offer.status_${parsed.status}` : 'offer.updated',
      resource: 'marketing_offers',
      resourceId: id,
      details: { title: updated.title, status: updated.status },
      req,
    });

    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-offers-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid offer ID.' }, { status: 400 });
    }
    const deleted = await MarketingOffer.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Offer not found.' }, { status: 404 });

    await writeMarketingAuditLog({
      action: 'offer.deleted',
      resource: 'marketing_offers',
      resourceId: id,
      details: { title: deleted.title },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
