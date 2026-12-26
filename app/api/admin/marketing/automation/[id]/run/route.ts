import { NextResponse, type NextRequest } from 'next/server';
import { executeAutomationJob } from '@/lib/marketing/automation';
import {
  guardMarketingApi,
  handleMarketingError,
  isValidObjectId,
  writeMarketingAuditLog,
} from '@/lib/marketing/security';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await guardMarketingApi(req, {
    scope: 'mkt-automation-run',
    limit: 10,
    requireCsrf: true,
  });
  if (denied) return denied;
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid ID.' }, { status: 400 });
    const body = await req.json().catch(() => ({}));
    const triggeredBy = body?.retry ? 'retry' : 'manual';
    const attempt = Math.max(1, Number(body?.attempt || 1));

    const result = await executeAutomationJob(id, triggeredBy, attempt);
    await writeMarketingAuditLog({
      action: `automation_job.${triggeredBy}`,
      resource: 'marketing_automation_jobs',
      resourceId: id,
      details: result,
      req,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleMarketingError(err);
  }
}
