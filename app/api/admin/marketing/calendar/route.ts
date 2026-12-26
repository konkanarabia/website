import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';
import { MarketingCalendarEntry } from '@/lib/models/marketing/MarketingCalendarEntry';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';

const createSchema = z.object({
  title: z.string().min(2).max(180),
  entryType: z.enum(['offer', 'blog', 'social', 'campaign', 'audit', 'reminder']).default('campaign'),
  channel: z.string().max(80).optional(),
  date: z.string().min(4),
  status: z.enum(['planned', 'in_progress', 'approved', 'completed', 'cancelled']).default('planned'),
  notes: z.string().max(1000).optional(),
  reminderEnabled: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-calendar' });
  if (denied) return denied;
  try {
    const [entries, scheduledOffers, scheduledBlogs, scheduledSocial] = await Promise.all([
      MarketingCalendarEntry.find().sort({ date: 1 }).limit(200).lean(),
      MarketingOffer.find({ scheduledDate: { $ne: null } })
        .select('title status scheduledDate category')
        .lean(),
      MarketingBlogPost.find({ scheduledDate: { $ne: null } })
        .select('title status scheduledDate')
        .lean(),
      MarketingSocialPost.find({ scheduledDate: { $ne: null } })
        .select('title status scheduledDate platform')
        .lean(),
    ]);

    const unified = [
      ...entries.map((e) => ({
        ...serializeDoc(e as unknown as Record<string, unknown>),
        date: e.date,
        source: 'calendar',
      })),
      ...scheduledOffers.map((o) => ({
        id: `offer:${o._id.toString()}`,
        title: o.title,
        entryType: 'offer',
        channel: o.category,
        date: o.scheduledDate,
        status: o.status,
        reminderEnabled: false,
        source: 'offers',
      })),
      ...scheduledBlogs.map((b) => ({
        id: `blog:${b._id.toString()}`,
        title: b.title,
        entryType: 'blog',
        channel: 'Blog',
        date: b.scheduledDate,
        status: b.status,
        reminderEnabled: false,
        source: 'blog',
      })),
      ...scheduledSocial.map((s) => ({
        id: `social:${s._id.toString()}`,
        title: s.title,
        entryType: 'social',
        channel: s.platform,
        date: s.scheduledDate,
        status: s.status,
        reminderEnabled: false,
        source: 'social',
      })),
    ].sort((a, b) => new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime());

    return NextResponse.json({ items: unified });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-calendar-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const doc = await MarketingCalendarEntry.create({
      ...parsed,
      date: new Date(parsed.date),
    });
    return NextResponse.json(
      serializeDoc(doc.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
