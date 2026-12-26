import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingCalendarEntry } from '@/lib/models/marketing/MarketingCalendarEntry';

const updateSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  date: z.string().optional(),
  status: z.enum(['planned', 'in_progress', 'approved', 'completed', 'cancelled']).optional(),
  notes: z.string().max(1000).optional(),
  reminderEnabled: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-calendar-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.date) update.date = new Date(parsed.date);
    const updated = await MarketingCalendarEntry.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true },
    ).lean();
    if (!updated) return NextResponse.json({ error: 'Entry not found.' }, { status: 404 });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-calendar-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    await MarketingCalendarEntry.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleMarketingError(err);
  }
}
