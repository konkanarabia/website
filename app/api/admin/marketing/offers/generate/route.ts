import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';

const reqSchema = z.object({
  category: z.string().min(2).max(60),
  destination: z.string().max(120).optional(),
  priceHint: z.number().min(0).optional(),
  currency: z.enum(['INR', 'AED', 'USD']).default('INR'),
  discountPercent: z.number().min(0).max(80).optional(),
  occasion: z.string().max(120).optional(),
  notes: z.string().max(500).optional(),
});

const aiOfferSchema = z.object({
  title: z.string(),
  shortTagline: z.string(),
  description: z.string(),
  terms: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  whatsappMessage: z.string(),
  socialCaptions: z.object({
    instagram: z.string(),
    facebook: z.string(),
    linkedin: z.string(),
    x: z.string(),
  }),
  posterContent: z.object({
    headline: z.string(),
    subheadline: z.string(),
    highlights: z.array(z.string()),
    cta: z.string(),
    footerNote: z.string(),
  }),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 20, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { data, model } = await generateMarketingJson({
      prompt: `Create a high-converting daily hospitality offer DRAFT for KonkanArabia Hospitality & Holiday Group.
Details:
- Category: ${input.category}
- Destination / Division: ${input.destination || 'Konkan / Goa / Dubai'}
- Starting Price: ${input.priceHint ? `${input.currency} ${input.priceHint}` : `Realistic starting rate in ${input.currency}`}
- Discount: ${input.discountPercent ? `${input.discountPercent}% off` : 'Optional seasonal savings'}
- Occasion / Theme: ${input.occasion || 'Daily Special'}
- Extra Notes: ${input.notes || 'None'}

Include:
1. Catchy title, shortTagline, persuasive description, clear booking terms.
2. SEO title (50–60 chars) & meta description (135–155 chars).
3. WhatsApp promotional message formatted with clean emojis & bullet points.
4. Platform-tailored social captions (instagram, facebook, linkedin, x).
5. Promotional posterContent (headline, subheadline, 3–4 highlights, cta, footerNote).
Do NOT invent fake star ratings or fabricated awards.`,
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          shortTagline: { type: 'string' },
          description: { type: 'string' },
          terms: { type: 'string' },
          seoTitle: { type: 'string' },
          seoDescription: { type: 'string' },
          whatsappMessage: { type: 'string' },
          socialCaptions: {
            type: 'object',
            properties: {
              instagram: { type: 'string' },
              facebook: { type: 'string' },
              linkedin: { type: 'string' },
              x: { type: 'string' },
            },
            required: ['instagram', 'facebook', 'linkedin', 'x'],
          },
          posterContent: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              subheadline: { type: 'string' },
              highlights: { type: 'array', items: { type: 'string' } },
              cta: { type: 'string' },
              footerNote: { type: 'string' },
            },
            required: ['headline', 'subheadline', 'highlights', 'cta', 'footerNote'],
          },
        },
        required: [
          'title',
          'shortTagline',
          'description',
          'terms',
          'seoTitle',
          'seoDescription',
          'whatsappMessage',
          'socialCaptions',
          'posterContent',
        ],
      },
      zodSchema: aiOfferSchema,
    });

    return NextResponse.json({ generated: data, model });
  } catch (err) {
    return handleMarketingError(err);
  }
}
