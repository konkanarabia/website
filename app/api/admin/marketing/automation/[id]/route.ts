import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  serializeDoc,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';
import { MarketingAutomationJob } from '@/lib/models/marketing/MarketingAutomationJob';

const updateSchema = z.object({
  enabled: z.boolean().optional(),
  cronSchedule: z.string().min(5).max(60).optional(),
  maxRetries: z.number().int().min(0).max(5).optional(),
  notifyEmail: z.string().max(160).optional(),
  notifyInApp: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-automation-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const parsed = updateSchema.parse(await req.json());
    const updated = await MarketingAutomationJob.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true },
    ).lean();
    if (!updated) return NextResponse.json({ error: 'Job not found.' }, { status: 404 });

    await writeMarketingAuditLog({
      action: 'automation_job.updated',
      resource: 'marketing_automation_jobs',
      resourceId: id,
      details: { jobType: updated.jobType, enabled: updated.enabled },
      req,
    });
    return NextResponse.json(serializeDoc(updated as unknown as Record<string, unknown>));
  } catch (err) {
    return handleMarketingError(err);
  }
}
