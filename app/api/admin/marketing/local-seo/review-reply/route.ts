import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingText } from '@/lib/marketing/gemini';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';

const reqSchema = z.object({
  reviewerName: z.string().max(80).optional(),
  rating: z.number().int().min(1).max(5),
  reviewText: z.string().min(5).max(2000),
  location: z.string().max(100).default('Vashi, Navi Mumbai'),
});

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-ai', limit: 20, requireCsrf: true });
  if (denied) return denied;
  try {
    const input = reqSchema.parse(await req.json());
    const { text, model } = await generateMarketingText({
      prompt: `Draft a warm, empathetic, professional Google Business Profile owner response for KonkanArabia Hospitality & Holiday Group (${input.location}).
Guest Name: ${input.reviewerName || 'Valued Guest'}
Star Rating: ${input.rating}/5
Review Text: "${input.reviewText}"

Rules:
- Keep it concise (60–110 words), authentic, and non-robotic.
- For 4–5 stars: thank warmly and mention welcoming them again for coastal stays / Goa / Dubai trips.
- For 1–3 stars: apologize sincerely without being defensive, offer direct offline resolution at bookings@konkanarabiahospitalitygroup.com or +91-9370528517.
- Output ONLY the reply text ready for manual review.`,
    });
    return NextResponse.json({ reply: text, model });
  } catch (err) {
    return handleMarketingError(err);
  }
}
