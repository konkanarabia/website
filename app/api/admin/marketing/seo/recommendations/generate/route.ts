import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

const reqSchema = z.object({
  recommendationId: z.string().optional(),
  url: z.string().max(400),
  issue: z.string().max(400),
  context: z.string().max(1500).optional(),
  saveAsDraft: z.boolean().optional(),
});

const aiSchema = z.object({
  optimizedTitleDraft: z.string(),
  optimizedMetaDraft: z.string(),
  aiSolution: z.string(),
  suggestedKeywords: z.array(z.string()),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 20, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { data, model } = await generateMarketingJson({
      prompt: `Provide a precise, actionable SEO fix DRAFT for this KonkanArabia public page.
URL: ${input.url}
Issue: ${input.issue}
Extra Context: ${input.context || 'None'}

Return:
- optimizedTitleDraft (50–60 characters, single brand suffix only)
- optimizedMetaDraft (140–155 characters with clear CTA)
- aiSolution (step-by-step developer/editor implementation draft, including example HTML/metadata/alt text if relevant)
- suggestedKeywords (5–8 realistic target keywords)`,
      schema: {
        type: 'object',
        properties: {
          optimizedTitleDraft: { type: 'string' },
          optimizedMetaDraft: { type: 'string' },
          aiSolution: { type: 'string' },
          suggestedKeywords: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'optimizedTitleDraft',
          'optimizedMetaDraft',
          'aiSolution',
          'suggestedKeywords',
        ],
      },
      zodSchema: aiSchema,
    });

    if (input.recommendationId && isValidObjectId(input.recommendationId)) {
      const updated = await MarketingSeoRecommendation.findByIdAndUpdate(
        input.recommendationId,
        {
          $set: {
            optimizedTitleDraft: data.optimizedTitleDraft,
            optimizedMetaDraft: data.optimizedMetaDraft,
            aiSolution: data.aiSolution,
            status: 'draft',
          },
        },
        { new: true },
      ).lean();
      return NextResponse.json({
        generated: data,
        model,
        updated: updated ? serializeDoc(updated as unknown as Record<string, unknown>) : null,
      });
    }

    if (input.saveAsDraft) {
      const created = await MarketingSeoRecommendation.create({
        category: 'metadata',
        issue: input.issue,
        affectedUrl: input.url,
        severity: 'medium',
        explanation: input.context || 'Generated via AI SEO Optimisation workbench.',
        suggestedImprovement: 'Review and apply optimized metadata draft manually.',
        aiSolution: data.aiSolution,
        optimizedTitleDraft: data.optimizedTitleDraft,
        optimizedMetaDraft: data.optimizedMetaDraft,
        status: 'draft',
      });
      return NextResponse.json({
        generated: data,
        model,
        created: serializeDoc(created.toObject() as unknown as Record<string, unknown>),
      });
    }

    return NextResponse.json({ generated: data, model });
  } catch (err) {
    return handleMarketingError(err);
  }
}
