import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';

const reqSchema = z.object({
  seedTopic: z.string().min(2).max(160),
  location: z.string().max(100).optional(),
  saveToDb: z.boolean().default(true),
});

const aiSchema = z.object({
  keywords: z.array(
    z.object({
      term: z.string(),
      cluster: z.string(),
      intent: z.enum(['informational', 'commercial', 'transactional', 'navigational', 'local']),
      difficultyEstimate: z.enum(['low', 'medium', 'high']),
      priority: z.enum(['high', 'medium', 'low']),
      targetUrl: z.string(),
    }),
  ),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 20, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { data, model } = await generateMarketingJson({
      prompt: `Generate 12 high-value SEO keyword suggestions for KonkanArabia Hospitality & Holiday Group.
Seed Topic: ${input.seedTopic}
Target Location: ${input.location || 'Navi Mumbai, Konkan, Goa, Dubai'}

Mix commercial, transactional, informational, and local long-tail keywords. Suggest matching paths on https://konkanarabiahospitalitygroup.com/ (e.g. /destinations, /pednecar, /hospitality, /franchise, /visas, /blog). Do NOT fabricate search volume numbers.`,
      schema: {
        type: 'object',
        properties: {
          keywords: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                term: { type: 'string' },
                cluster: { type: 'string' },
                intent: {
                  type: 'string',
                  enum: ['informational', 'commercial', 'transactional', 'navigational', 'local'],
                },
                difficultyEstimate: { type: 'string', enum: ['low', 'medium', 'high'] },
                priority: { type: 'string', enum: ['high', 'medium', 'low'] },
                targetUrl: { type: 'string' },
              },
              required: ['term', 'cluster', 'intent', 'difficultyEstimate', 'priority', 'targetUrl'],
            },
          },
        },
        required: ['keywords'],
      },
      zodSchema: aiSchema,
    });

    let savedCount = 0;
    if (input.saveToDb) {
      for (const kw of data.keywords) {
        const res = await MarketingKeyword.updateOne(
          { term: kw.term.toLowerCase().trim() },
          {
            $setOnInsert: {
              term: kw.term.toLowerCase().trim(),
              cluster: kw.cluster,
              intent: kw.intent,
              location: input.location || 'India / UAE',
              targetUrl: kw.targetUrl,
              difficultyEstimate: kw.difficultyEstimate,
              priority: kw.priority,
              status: 'planned',
              source: 'ai_gemini',
            },
          },
          { upsert: true },
        );
        if (res.upsertedCount > 0) savedCount += 1;
      }
    }
    return NextResponse.json({ keywords: data.keywords, savedCount, model });
  } catch (err) {
    return handleMarketingError(err);
  }
}
