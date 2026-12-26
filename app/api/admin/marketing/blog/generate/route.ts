import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import { analyzeBlogReadability } from '@/lib/marketing/readability';
import { buildArticleSchema } from '@/lib/marketing/schema-builders';
import {
  guardMarketingApi,
  handleMarketingError,
  safeJsonLdString,
  slugify,
} from '@/lib/marketing/security';

const reqSchema = z.object({
  topic: z.string().min(3).max(200),
  primaryKeyword: z.string().min(2).max(120).optional(),
  tone: z.enum(['informative', 'luxury', 'family_friendly', 'seo_guide']).default('seo_guide'),
  targetWordCount: z.number().int().min(400).max(1800).default(900),
});

const aiBlogSchema = z.object({
  title: z.string(),
  seoTitle: z.string(),
  metaDescription: z.string(),
  excerpt: z.string(),
  targetKeywords: z.array(z.string()),
  outline: z.array(z.string()),
  contentMarkdown: z.string(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
  internalLinkSuggestions: z.array(
    z.object({ anchorText: z.string(), targetUrl: z.string(), reason: z.string() }),
  ),
  imagePrompts: z.array(z.string()),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 15, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { data, model } = await generateMarketingJson({
      prompt: `Write a comprehensive, SEO-optimized hospitality & travel blog article DRAFT for KonkanArabia Hospitality & Holiday Group.
Topic: ${input.topic}
Primary Keyword: ${input.primaryKeyword || input.topic}
Tone: ${input.tone}
Target Length: ~${input.targetWordCount} words

Requirements:
- Engaging H1-free Markdown body using ## H2 and ### H3 headings, bullet points, practical tips, and a clear booking CTA mentioning KonkanArabia (WhatsApp +91-9370528517 / PedneCar +91-8625807465 where relevant).
- seoTitle: 50–60 chars (single brand suffix only).
- metaDescription: 135–155 chars.
- 5–7 targetKeywords.
- 4 practical FAQs.
- 3–4 internalLinkSuggestions pointing to real public paths on https://konkanarabiahospitalitygroup.com/ (/destinations, /holidays, /hospitality, /pednecar, /restaurants, /visas, /franchise, /contact).
- 3 detailed imagePrompts for editorial photography.
Do NOT invent fake customer reviews, fake prices without noting "indicative", or fake awards.`,
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          seoTitle: { type: 'string' },
          metaDescription: { type: 'string' },
          excerpt: { type: 'string' },
          targetKeywords: { type: 'array', items: { type: 'string' } },
          outline: { type: 'array', items: { type: 'string' } },
          contentMarkdown: { type: 'string' },
          faqs: {
            type: 'array',
            items: {
              type: 'object',
              properties: { question: { type: 'string' }, answer: { type: 'string' } },
              required: ['question', 'answer'],
            },
          },
          internalLinkSuggestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                anchorText: { type: 'string' },
                targetUrl: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['anchorText', 'targetUrl', 'reason'],
            },
          },
          imagePrompts: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'title',
          'seoTitle',
          'metaDescription',
          'excerpt',
          'targetKeywords',
          'outline',
          'contentMarkdown',
          'faqs',
          'internalLinkSuggestions',
          'imagePrompts',
        ],
      },
      zodSchema: aiBlogSchema,
      timeoutMs: 60_000,
    });

    const slug = slugify(data.title);
    const readability = analyzeBlogReadability({
      title: data.title,
      seoTitle: data.seoTitle,
      metaDescription: data.metaDescription,
      contentMarkdown: data.contentMarkdown,
      targetKeywords: data.targetKeywords,
      faqCount: data.faqs.length,
    });
    const articleSchemaJson = safeJsonLdString(
      buildArticleSchema({ title: data.title, description: data.metaDescription, slug }),
    );

    return NextResponse.json({
      generated: { ...data, slug, readability, articleSchemaJson },
      model,
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
