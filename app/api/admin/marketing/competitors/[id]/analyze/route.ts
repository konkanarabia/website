import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { fetchPublicPageSnapshot } from '@/lib/marketing/crawler';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingCompetitor } from '@/lib/models/marketing/MarketingCompetitor';

const aiSchema = z.object({
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  contentOpportunities: z.array(z.string()),
  recommendedActions: z.array(z.string()),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 12, requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const comp = await MarketingCompetitor.findById(id);
    if (!comp) return NextResponse.json({ error: 'Competitor not found.' }, { status: 404 });

    // Refresh public snapshot read-only
    let snap = comp.lastSnapshot;
    try {
      const fresh = await fetchPublicPageSnapshot(comp.url);
      snap = {
        fetchedAt: new Date(),
        statusCode: fresh.summary.statusCode,
        title: fresh.summary.title,
        metaDescription: fresh.summary.metaDescription,
        h1Texts: fresh.summary.h1Texts,
        schemaTypes: fresh.summary.schemaTypes,
        wordCount: fresh.summary.wordCount,
        imageCount: fresh.summary.imageCount,
        missingAltCount: fresh.summary.missingAltCount,
      };
      comp.lastSnapshot = snap;
    } catch (err) {
      if (!snap) {
        comp.lastSnapshot = {
          fetchedAt: new Date(),
          statusCode: 0,
          title: '',
          metaDescription: '',
          h1Texts: [],
          schemaTypes: [],
          wordCount: 0,
          imageCount: 0,
          missingAltCount: 0,
          error: err instanceof Error ? err.message : 'Could not fetch competitor URL',
        };
      }
    }

    const { data, model } = await generateMarketingJson({
      prompt: `Analyze this public hospitality/travel competitor versus KonkanArabia Hospitality & Holiday Group (konkanarabiahospitalitygroup.com).
Competitor: ${comp.name} (${comp.url})
Focus Area: ${comp.focusArea}
Observed Homepage Title: ${snap?.title || 'Unavailable'}
Observed Meta Description: ${snap?.metaDescription || 'Unavailable'}
Observed H1s: ${snap?.h1Texts?.join(' | ') || 'Unavailable'}
Observed Schema Types: ${snap?.schemaTypes?.join(', ') || 'None detected'}
Word Count: ${snap?.wordCount ?? 'Unknown'}
Notes: ${comp.notes || 'None'}

Provide honest strategic comparison:
- strengths (what competitor does well on-page or positioning)
- gaps (where they are weak or missing schema/content/regional focus)
- contentOpportunities (topics/landing pages KonkanArabia can win)
- recommendedActions (concrete steps for manual review)`,
      schema: {
        type: 'object',
        properties: {
          strengths: { type: 'array', items: { type: 'string' } },
          gaps: { type: 'array', items: { type: 'string' } },
          contentOpportunities: { type: 'array', items: { type: 'string' } },
          recommendedActions: { type: 'array', items: { type: 'string' } },
        },
        required: ['strengths', 'gaps', 'contentOpportunities', 'recommendedActions'],
      },
      zodSchema: aiSchema,
    });

    comp.aiComparison = { ...data, generatedAt: new Date() };
    await comp.save();

    return NextResponse.json({
      competitor: serializeDoc(comp.toObject() as unknown as Record<string, unknown>),
      model,
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
