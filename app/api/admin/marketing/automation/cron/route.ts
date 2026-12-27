import { NextResponse, type NextRequest } from 'next/server';
import {
  ensureDefaultAutomationJobs,
  executeAutomationJob,
  isCronJobDue,
} from '@/lib/marketing/automation';
import { timingSafeEqualStr } from '@/lib/marketing/security';
import { isMongoConfigured } from '@/lib/mongodb';
import { MarketingAutomationJob } from '@/lib/models/marketing/MarketingAutomationJob';

/**
 * Webhook endpoint for an external scheduler (GitHub Actions, Netlify Scheduled Functions, etc.).
 * Protected by Bearer CRON_SECRET. Never modifies the live public website — only creates drafts/audits/reports.
 * Respects each job's day-of-week / day-of-month / month cadence in UTC and skips duplicates on the same UTC date.
 * Pass `?force=1` to run all enabled jobs immediately regardless of schedule.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim() || '';
  if (!secret || secret.length < 16) {
    return NextResponse.json(
      { error: 'CRON_SECRET is not configured (minimum 16 chars).' },
      { status: 503 },
    );
  }
  const auth = req.headers.get('authorization') || '';
  const expected = `Bearer ${secret}`;
  if (!timingSafeEqualStr(auth, expected)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: 'MONGO_URI is not configured.' }, { status: 503 });
  }

  const force = req.nextUrl.searchParams.get('force') === '1';
  const now = new Date();

  await ensureDefaultAutomationJobs();
  const enabledJobs = await MarketingAutomationJob.find({ enabled: true }).lean();
  const results: { jobType: string; status: string; summary: string }[] = [];
  const skippedJobs: { jobType: string; reason: string }[] = [];

  for (const job of enabledJobs) {
    if (!force) {
      const check = isCronJobDue(job.cronSchedule, job.lastRunAt, now);
      if (!check.due) {
        skippedJobs.push({ jobType: job.jobType, reason: check.reason });
        continue;
      }
    }
    try {
      const r = await executeAutomationJob(job._id.toString(), 'cron', 1);
      results.push({ jobType: job.jobType, status: r.status, summary: r.summary });
    } catch (err) {
      results.push({
        jobType: job.jobType,
        status: 'failed',
        summary: err instanceof Error ? err.message : 'Failed',
      });
    }
  }

  return NextResponse.json({
    executed: results.length,
    skipped: skippedJobs.length,
    force,
    results,
    skippedJobs,
  });
}
