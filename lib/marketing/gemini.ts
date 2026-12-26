import type { z } from 'zod';
import { geminiGenerateText } from '@/lib/gemini-generate';
import { MARKETING_BRAND } from './constants';
import { GeminiNotConfiguredError } from './security';

export const MARKETING_SYSTEM_PROMPT = `You are the Senior Hospitality Digital Marketing & SEO Strategist for ${MARKETING_BRAND.brandName} (${MARKETING_BRAND.targetWebsite}).

Verified divisions:
${MARKETING_BRAND.coreDivisions.map((d) => `- ${d}`).join('\n')}

Verified offices:
- Corporate HQ: Vashi, Navi Mumbai, Maharashtra 400703 (${MARKETING_BRAND.primaryPhone})
- PedneCar Goa Fleet Desk: Mapusa, Goa 403507 (${MARKETING_BRAND.goaFleetPhone})
- Registered Office: Malvan, Maharashtra 416606
- International Desk: KonkanArabia Tourism LLC, Al Barsha 1, Dubai, UAE (${MARKETING_BRAND.dubaiPhone})

Voice: warm, trustworthy, coastal luxury, transparent pricing, authentic hospitality, clear call-to-action.
STRICT RULES:
- Never fabricate awards, guest ratings, customer testimonials, traffic metrics, or unverified legal/tax claims.
- Every output is a DRAFT for human review before any manual publication.`;

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

export async function generateMarketingJson<T>(options: {
  prompt: string;
  schema: Record<string, unknown>;
  zodSchema: z.ZodType<T>;
  extraSystemInstruction?: string;
  timeoutMs?: number;
}): Promise<{ data: T; model: string }> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new GeminiNotConfiguredError();
  }

  const systemInstruction = options.extraSystemInstruction
    ? `${MARKETING_SYSTEM_PROMPT}\n\n${options.extraSystemInstruction}`
    : MARKETING_SYSTEM_PROMPT;

  const result = await geminiGenerateText(options.prompt, {
    responseMimeType: 'application/json',
    responseSchema: options.schema,
    systemInstruction,
    timeoutMs: options.timeoutMs ?? 45_000,
  });

  if (!result.ok) {
    if (/GEMINI_API_KEY/i.test(result.error)) {
      throw new GeminiNotConfiguredError(result.error);
    }
    throw new Error(`Gemini AI generation failed: ${result.error}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFences(result.text));
  } catch {
    throw new Error('Gemini returned malformed JSON. Please retry generation.');
  }

  const data = options.zodSchema.parse(parsed);
  return { data, model: result.model };
}

export async function generateMarketingText(options: {
  prompt: string;
  extraSystemInstruction?: string;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new GeminiNotConfiguredError();
  }

  const systemInstruction = options.extraSystemInstruction
    ? `${MARKETING_SYSTEM_PROMPT}\n\n${options.extraSystemInstruction}`
    : MARKETING_SYSTEM_PROMPT;

  const result = await geminiGenerateText(options.prompt, {
    systemInstruction,
    timeoutMs: options.timeoutMs ?? 45_000,
  });

  if (!result.ok) {
    throw new Error(`Gemini AI generation failed: ${result.error}`);
  }
  return { text: result.text.trim(), model: result.model };
}
