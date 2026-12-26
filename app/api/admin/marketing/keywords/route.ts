import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  escapeRegex,
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';

const createSchema = z.object({
  term: z.string().min(2).max(160),
  cluster: z.string().min(1).max(80).default('General'),
  intent: z
    .enum(['informational', 'commercial', 'transactional', 'navigational', 'local'])
    .default('commercial'),
  location: z.string().max(100).optional(),
  targetUrl: z.string().max(250).optional(),
  difficultyEstimate: z.enum(['low', 'medium', 'high']).default('medium'),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  currentRankNote: z.string().max(240).optional(),
  status: z.enum(['tracking', 'planned', 'targeted', 'archived']).default('planned'),
  source: z.enum(['manual', 'ai_gemini', 'search_console']).default('manual'),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-keywords-list' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get('q')?.trim();
    const priority = sp.get('priority');
    const intent = sp.get('intent');
    const filter: Record<string, unknown> = {};
    if (priority && priority !== 'all') filter.priority = priority;
    if (intent && intent !== 'all') filter.intent = intent;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ term: rx }, { cluster: rx }, { location: rx }];
    }
    const items = await MarketingKeyword.find(filter).sort({ createdAt: -1 }).limit(300).lean();
    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-keywords-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const doc = await MarketingKeyword.create({ ...parsed, term: parsed.term.toLowerCase() });
    return NextResponse.json(
      serializeDoc(doc.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
