import { NextResponse, type NextRequest } from 'next/server';
import { ensureDefaultAutomationJobs } from '@/lib/marketing/automation';
import { getMarketingReadiness } from '@/lib/marketing/env';
import {
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingAutomationJob } from '@/lib/models/marketing/MarketingAutomationJob';
import { MarketingAutomationLog } from '@/lib/models/marketing/MarketingAutomationLog';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-automation' });
  if (denied) return denied;
  try {
    await ensureDefaultAutomationJobs();
    const [jobs, logs] = await Promise.all([
      MarketingAutomationJob.find().sort({ createdAt: 1 }).lean(),
      MarketingAutomationLog.find().sort({ startedAt: -1 }).limit(40).lean(),
    ]);
    return NextResponse.json({
      readiness: getMarketingReadiness(),
      jobs: jobs.map((j) => serializeDoc(j as unknown as Record<string, unknown>)),
      logs: logs.map((l) => serializeDoc(l as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
