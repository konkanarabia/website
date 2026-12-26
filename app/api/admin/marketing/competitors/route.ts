import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { fetchPublicPageSnapshot } from '@/lib/marketing/crawler';
import {
  assertSafePublicUrl,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingCompetitor } from '@/lib/models/marketing/MarketingCompetitor';

const createSchema = z.object({
  name: z.string().min(2).max(120),
  url: z.string().url().max(300),
  focusArea: z.string().max(120).default('Konkan & Goa Tours'),
  notes: z.string().max(1000).optional(),
  fetchNow: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-competitors' });
  if (denied) return denied;
  try {
    const items = await MarketingCompetitor.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-competitors-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const safeUrl = assertSafePublicUrl(parsed.url).toString();
    let lastSnapshot;
    if (parsed.fetchNow) {
      try {
        const snap = await fetchPublicPageSnapshot(safeUrl);
        lastSnapshot = {
          fetchedAt: new Date(),
          statusCode: snap.summary.statusCode,
          title: snap.summary.title,
          metaDescription: snap.summary.metaDescription,
          h1Texts: snap.summary.h1Texts,
          schemaTypes: snap.summary.schemaTypes,
          wordCount: snap.summary.wordCount,
          imageCount: snap.summary.imageCount,
          missingAltCount: snap.summary.missingAltCount,
        };
      } catch (err) {
        lastSnapshot = {
          fetchedAt: new Date(),
          statusCode: 0,
          title: '',
          metaDescription: '',
          h1Texts: [],
          schemaTypes: [],
          wordCount: 0,
          imageCount: 0,
          missingAltCount: 0,
          error: err instanceof Error ? err.message : 'Unable to fetch public page',
        };
      }
    }
    const doc = await MarketingCompetitor.create({
      name: parsed.name,
      url: safeUrl,
      focusArea: parsed.focusArea,
      notes: parsed.notes,
      lastSnapshot,
    });
    return NextResponse.json(
      serializeDoc(doc.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
