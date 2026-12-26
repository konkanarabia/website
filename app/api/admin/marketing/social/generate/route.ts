import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';

const reqSchema = z.object({
  platforms: z
    .array(z.enum(['instagram', 'facebook', 'linkedin', 'x', 'whatsapp']))
    .min(1)
    .max(5),
  campaignType: z.string().min(2).max(60),
  campaignName: z.string().max(120).optional(),
  brief: z.string().min(4).max(1000),
});

const aiSchema = z.object({
  posts: z.array(
    z.object({
      platform: z.enum(['instagram', 'facebook', 'linkedin', 'x', 'whatsapp']),
      title: z.string(),
      caption: z.string(),
      hashtags: z.array(z.string()),
      cta: z.string(),
    }),
  ),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 20, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { data, model } = await generateMarketingJson({
      prompt: `Generate platform-native social media campaign post DRAFTS for KonkanArabia Hospitality & Holiday Group.
Platforms: ${input.platforms.join(', ')}
Campaign Type: ${input.campaignType}
Campaign Name: ${input.campaignName || 'General Campaign'}
Brief: ${input.brief}

Guidelines per platform:
- instagram: visual storytelling, crisp hook, emojis, 8–12 relevant hashtags
- facebook: warm informative copy, booking link placeholder / WhatsApp number (+91-9370528517), 3–5 hashtags
- linkedin: executive hospitality/B2B/franchise tone, crisp takeaways, 3–5 hashtags
- x: concise punchy post strictly under 260 characters, 2–3 hashtags
- whatsapp: broadcast-ready formatting with *bold* lines and clear reply CTA (no excessive hashtags)`,
      schema: {
        type: 'object',
        properties: {
          posts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                platform: {
                  type: 'string',
                  enum: ['instagram', 'facebook', 'linkedin', 'x', 'whatsapp'],
                },
                title: { type: 'string' },
                caption: { type: 'string' },
                hashtags: { type: 'array', items: { type: 'string' } },
                cta: { type: 'string' },
              },
              required: ['platform', 'title', 'caption', 'hashtags', 'cta'],
            },
          },
        },
        required: ['posts'],
      },
      zodSchema: aiSchema,
    });
    return NextResponse.json({ posts: data.posts, model });
  } catch (err) {
    return handleMarketingError(err);
  }
}
