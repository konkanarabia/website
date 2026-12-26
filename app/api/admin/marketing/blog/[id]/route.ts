import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { analyzeBlogReadability } from '@/lib/marketing/readability';
import { buildArticleSchema } from '@/lib/marketing/schema-builders';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  safeJsonLdString,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  seoTitle: z.string().max(180).optional(),
  metaDescription: z.string().max(320).optional(),
  targetKeywords: z.array(z.string()).optional(),
  outline: z.array(z.string()).optional(),
  contentMarkdown: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
  status: z.enum(['draft', 'review', 'approved', 'archived']).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-blog-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const existing = await MarketingBlogPost.findById(id).lean();
    if (!existing) return NextResponse.json({ error: 'Blog post not found.' }, { status: 404 });

    const merged = {
      title: parsed.title ?? existing.title,
      seoTitle: parsed.seoTitle ?? existing.seoTitle,
      metaDescription: parsed.metaDescription ?? existing.metaDescription,
      contentMarkdown: parsed.contentMarkdown ?? existing.contentMarkdown,
      targetKeywords: parsed.targetKeywords ?? existing.targetKeywords,
      faqs: parsed.faqs ?? existing.faqs,
    };

    const readability = analyzeBlogReadability({
      ...merged,
      faqCount: merged.faqs.length,
    });
    const articleSchemaJson = safeJsonLdString(
      buildArticleSchema({
        title: merged.title,
        description: merged.metaDescription,
        slug: existing.slug,
      }),
    );

    const updated = await MarketingBlogPost.findByIdAndUpdate(
      id,
      {
        $set: {
          ...parsed,
          readability,
          articleSchemaJson,
          ...(parsed.status === 'approved' ? { approvedAt: new Date() } : {}),
        },
      },
      { new: true },
    ).lean();

    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-blog-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingBlogPost.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
