import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { analyzeBlogReadability } from '@/lib/marketing/readability';
import { buildArticleSchema } from '@/lib/marketing/schema-builders';
import {
  escapeRegex,
  guardMarketingApi,
  handleMarketingError,
  safeJsonLdString,
  serializeDoc,
  slugify,
} from '@/lib/marketing/security';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';

const createSchema = z.object({
  title: z.string().min(3).max(200),
  topic: z.string().max(200).default(''),
  targetKeywords: z.array(z.string()).default([]),
  seoTitle: z.string().max(180).default(''),
  metaDescription: z.string().max(320).default(''),
  outline: z.array(z.string()).default([]),
  contentMarkdown: z.string().default(''),
  excerpt: z.string().max(500).default(''),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  internalLinkSuggestions: z
    .array(z.object({ anchorText: z.string(), targetUrl: z.string(), reason: z.string() }))
    .default([]),
  imagePrompts: z.array(z.string()).default([]),
  status: z.enum(['draft', 'review', 'approved', 'archived']).default('draft'),
  scheduledDate: z.string().optional(),
  aiGenerated: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-blog-list' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const status = sp.get('status');
    const q = sp.get('q')?.trim();
    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { topic: rx }, { targetKeywords: rx }];
    }
    const items = await MarketingBlogPost.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-blog-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const slug = `${slugify(parsed.title)}-${Date.now().toString(36)}`;
    const seoTitle = parsed.seoTitle || parsed.title.slice(0, 60);
    const metaDescription = parsed.metaDescription || parsed.excerpt.slice(0, 155);
    const readability = analyzeBlogReadability({
      title: parsed.title,
      seoTitle,
      metaDescription,
      contentMarkdown: parsed.contentMarkdown,
      targetKeywords: parsed.targetKeywords,
      faqCount: parsed.faqs.length,
    });
    const articleSchemaJson = safeJsonLdString(
      buildArticleSchema({ title: parsed.title, description: metaDescription, slug }),
    );
    const doc = await MarketingBlogPost.create({
      ...parsed,
      slug,
      seoTitle,
      metaDescription,
      readability,
      articleSchemaJson,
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
