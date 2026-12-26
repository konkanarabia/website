import { NextResponse, type NextRequest } from 'next/server';
import {
  guardMarketingApi,
  handleMarketingError,
  toCsv,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-offers-export' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const format = (sp.get('format') || 'json').toLowerCase();
    const status = sp.get('status') || 'approved';

    const filter: Record<string, unknown> = {};
    if (status !== 'all') filter.status = status;

    const offers = await MarketingOffer.find(filter).sort({ updatedAt: -1 }).lean();

    if (offers.length > 0) {
      await MarketingOffer.updateMany(
        { _id: { $in: offers.map((o) => o._id) } },
        { $inc: { exportCount: 1 }, $set: { lastExportedAt: new Date() } },
      );
    }

    await writeMarketingAuditLog({
      action: 'offer.exported',
      resource: 'marketing_offers',
      details: { format, status, count: offers.length },
      req,
    });

    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      const csv = toCsv(
        [
          'Title',
          'Category',
          'Destination',
          'Currency',
          'Price',
          'Discount %',
          'Valid From',
          'Valid Until',
          'Status',
          'SEO Title',
          'SEO Description',
          'WhatsApp Message',
          'Terms',
        ],
        offers.map((o) => [
          o.title,
          o.category,
          o.targetDestination || '',
          o.currency,
          o.price,
          o.discountPercent ?? '',
          new Date(o.validFrom).toISOString().slice(0, 10),
          new Date(o.validUntil).toISOString().slice(0, 10),
          o.status,
          o.seoTitle || '',
          o.seoDescription || '',
          o.whatsappMessage || '',
          o.terms,
        ]),
      );
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="konkanarabia-offers-${dateStamp}.csv"`,
        },
      });
    }

    if (format === 'markdown' || format === 'md') {
      const md = [
        `# KonkanArabia Daily Offers Export (${status})`,
        `Generated: ${new Date().toISOString()}`,
        '> NOTE: Manually review before publishing to the live website.',
        '',
        ...offers.flatMap((o) => [
          `## ${o.title}`,
          `- **Category:** ${o.category} | **Destination:** ${o.targetDestination || 'General'}`,
          `- **Price:** ${o.currency} ${o.price}${o.discountPercent ? ` (${o.discountPercent}% OFF)` : ''}`,
          `- **Validity:** ${new Date(o.validFrom).toISOString().slice(0, 10)} → ${new Date(o.validUntil).toISOString().slice(0, 10)}`,
          `- **Status:** ${o.status}`,
          '',
          o.description,
          '',
          o.seoTitle ? `**SEO Title:** ${o.seoTitle}` : '',
          o.seoDescription ? `**SEO Description:** ${o.seoDescription}` : '',
          o.whatsappMessage ? `### WhatsApp Promo\n${o.whatsappMessage}` : '',
          o.terms ? `**Terms:** ${o.terms}` : '',
          '---',
          '',
        ]),
      ]
        .filter((line) => line !== undefined)
        .join('\n');
      return new NextResponse(md, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Content-Disposition': `attachment; filename="konkanarabia-offers-${dateStamp}.md"`,
        },
      });
    }

    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), status, offers }, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="konkanarabia-offers-${dateStamp}.json"`,
      },
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
