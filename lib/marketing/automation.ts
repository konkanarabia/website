import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import { MarketingAutomationJob } from '@/lib/models/marketing/MarketingAutomationJob';
import { MarketingAutomationLog } from '@/lib/models/marketing/MarketingAutomationLog';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';
import { MarketingCalendarEntry } from '@/lib/models/marketing/MarketingCalendarEntry';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';
import { MarketingReport } from '@/lib/models/marketing/MarketingReport';
import { MarketingSeoAudit } from '@/lib/models/marketing/MarketingSeoAudit';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';
import { MarketingSettings } from '@/lib/models/marketing/MarketingSettings';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';
import { DEFAULT_AUTOMATION_JOBS, DEFAULT_GBP_CHECKLIST, DEFAULT_OFFICES, MARKETING_BRAND } from './constants';
import { runReadOnlySeoAudit } from './crawler';
import { getMarketingEnv } from './env';
import { generateMarketingJson } from './gemini';
import { fetchSearchConsoleMetrics } from './google';
import { GeminiNotConfiguredError, slugify } from './security';

export async function getOrCreateMarketingSettings() {
  await dbConnect();
  const existing = await MarketingSettings.findOne({ key: 'global' }).lean();
  if (existing) return existing;

  const env = getMarketingEnv();
  let host = 'konkanarabiahospitalitygroup.com';
  try {
    host = new URL(env.targetUrl).hostname.replace(/^www\./, '');
  } catch {
    // keep default
  }
  const created = await MarketingSettings.findOneAndUpdate(
    { key: 'global' },
    {
      $setOnInsert: {
        key: 'global',
        targetWebsiteUrl: env.targetUrl,
        allowedAuditDomains: [host],
        brandName: MARKETING_BRAND.brandName,
        legalEntityNote:
          'Public docs show KonkanArabia Hospitality & Holiday Management Private Limited (and OPC suffix in README) — verify exact MCA suffix before legal publishing.',
        tagline: MARKETING_BRAND.tagline,
        primaryEmail: MARKETING_BRAND.primaryEmail,
        primaryPhone: MARKETING_BRAND.primaryPhone,
        whatsappNumber: MARKETING_BRAND.whatsappNumber,
        defaultCurrency: 'INR',
        defaultTheme: 'light',
        maxCrawlPages: 12,
        offices: DEFAULT_OFFICES,
        gbpChecklist: DEFAULT_GBP_CHECKLIST,
      },
    },
    { upsert: true, new: true },
  ).lean();
  return created!;
}

export async function ensureDefaultAutomationJobs() {
  await dbConnect();
  await Promise.all(
    DEFAULT_AUTOMATION_JOBS.map((job) =>
      MarketingAutomationJob.updateOne(
        { jobType: job.jobType },
        { $setOnInsert: job },
        { upsert: true },
      ),
    ),
  );
}

function matchesCronField(
  field: string,
  value: number,
  min: number,
  max: number,
  normalize?: (n: number) => number,
): boolean {
  const trimmed = field.trim();
  if (trimmed === '*') return true;
  const parts = trimmed.split(',');
  for (const part of parts) {
    const [rangePart, stepPart] = part.split('/');
    const step = stepPart ? Number.parseInt(stepPart, 10) : 1;
    if (!Number.isFinite(step) || step <= 0) return false;

    let start = min;
    let end = max;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map((n) => Number.parseInt(n, 10));
        if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
        start = normalize ? normalize(a) : a;
        end = normalize ? normalize(b) : b;
      } else {
        const exact = Number.parseInt(rangePart, 10);
        if (!Number.isFinite(exact)) return false;
        const normalized = normalize ? normalize(exact) : exact;
        if (!stepPart) {
          if (normalized === value) return true;
          continue;
        }
        start = normalized;
        end = max;
      }
    }
    if (value >= start && value <= end && (value - start) % step === 0) {
      return true;
    }
  }
  return false;
}

/**
 * Evaluates whether a 5-field cron job is due for a daily UTC trigger.
 * Hour/minute are ignored because the external scheduler invokes the endpoint once per day.
 * Prevents duplicate runs on the same UTC calendar date unless force-overridden by caller.
 */
export function isCronJobDue(
  cronSchedule: string,
  lastRunAt?: Date | string | null,
  now: Date = new Date(),
): { due: boolean; reason: string } {
  if (lastRunAt) {
    const last = lastRunAt instanceof Date ? lastRunAt : new Date(lastRunAt);
    if (!Number.isNaN(last.getTime())) {
      const sameUtcDay =
        last.getUTCFullYear() === now.getUTCFullYear() &&
        last.getUTCMonth() === now.getUTCMonth() &&
        last.getUTCDate() === now.getUTCDate();
      if (sameUtcDay) {
        return { due: false, reason: 'Already ran today (UTC).' };
      }
    }
  }

  const fields = cronSchedule.trim().split(/\s+/);
  if (fields.length !== 5) {
    return { due: true, reason: 'Non-standard cron expression; running.' };
  }

  const [, , domField, monthField, dowField] = fields;
  const dom = now.getUTCDate();
  const month = now.getUTCMonth() + 1;
  const dow = now.getUTCDay();

  const monthOk = matchesCronField(monthField, month, 1, 12);
  if (!monthOk) {
    return { due: false, reason: `Month ${month} (UTC) does not match "${cronSchedule}".` };
  }

  const domWild = domField.trim() === '*';
  const dowWild = dowField.trim() === '*';
  const domOk = matchesCronField(domField, dom, 1, 31);
  const dowOk = matchesCronField(dowField, dow, 0, 6, (n) => (n === 7 ? 0 : n));

  const dayOk = !domWild && !dowWild ? domOk || dowOk : domOk && dowOk;
  if (!dayOk) {
    return { due: false, reason: `Schedule "${cronSchedule}" is not due today (UTC).` };
  }

  return { due: true, reason: `Schedule "${cronSchedule}" is due today (UTC).` };
}

const offerDraftSchema = z.object({
  title: z.string(),
  shortTagline: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  discountPercent: z.number().min(0).max(80).optional(),
  terms: z.string(),
  targetDestination: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  whatsappMessage: z.string(),
});

export async function executeAutomationJob(
  jobId: string,
  triggeredBy: 'manual' | 'cron' | 'retry',
  attempt = 1,
) {
  await dbConnect();
  const job = await MarketingAutomationJob.findById(jobId);
  if (!job) throw new Error('Automation job not found.');

  const startedAt = new Date();
  const log = await MarketingAutomationLog.create({
    jobId: job._id.toString(),
    jobType: job.jobType,
    jobName: job.name,
    status: 'running',
    attempt,
    summary: `Started ${job.name} (${triggeredBy})`,
    triggeredBy,
    startedAt,
  });

  try {
    let summary = '';
    let status: 'success' | 'skipped' = 'success';
    const settings = await getOrCreateMarketingSettings();

    if (job.jobType === 'daily_seo_audit') {
      const cfg = (job.config || {}) as { maxPages?: number; checkBrokenLinks?: boolean };
      const { audit, recommendations } = await runReadOnlySeoAudit({
        targetUrl: settings.targetWebsiteUrl,
        allowedDomains: settings.allowedAuditDomains,
        maxPages: Number(cfg.maxPages || settings.maxCrawlPages || 10),
        checkBrokenLinks: Boolean(cfg.checkBrokenLinks),
        triggeredBy: `automation:${triggeredBy}`,
      });
      const savedAudit = await MarketingSeoAudit.create(audit);
      if (recommendations.length > 0) {
        await MarketingSeoRecommendation.insertMany(
          recommendations.map((r) => ({ ...r, auditId: savedAudit._id.toString() })),
        );
      }
      summary = `Audited ${audit.pagesCrawled} page(s). Health: ${audit.healthScore}/100. Draft recommendations: ${recommendations.length}.`;
    } else if (job.jobType === 'daily_offer_draft') {
      try {
        const { data } = await generateMarketingJson({
          prompt:
            'Generate 1 daily promotional offer draft for KonkanArabia Hospitality & Holiday Group (e.g., Konkan coastal getaway, Goa PedneCar bundle, or Dubai holiday escape). Realistic INR starting price. Always clearly mark as draft.',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              shortTagline: { type: 'string' },
              description: { type: 'string' },
              price: { type: 'number' },
              discountPercent: { type: 'number' },
              terms: { type: 'string' },
              targetDestination: { type: 'string' },
              seoTitle: { type: 'string' },
              seoDescription: { type: 'string' },
              whatsappMessage: { type: 'string' },
            },
            required: [
              'title',
              'shortTagline',
              'description',
              'price',
              'terms',
              'targetDestination',
              'seoTitle',
              'seoDescription',
              'whatsappMessage',
            ],
          },
          zodSchema: offerDraftSchema,
        });
        const now = new Date();
        await MarketingOffer.create({
          ...data,
          slug: `${slugify(data.title)}-${Date.now().toString(36)}`,
          category: 'holiday_package',
          currency: 'INR',
          validFrom: now,
          validUntil: new Date(now.getTime() + 7 * 86_400_000),
          imageUrls: [],
          status: 'draft',
          aiGenerated: true,
          exportCount: 0,
        });
        summary = `Created draft offer "${data.title}" awaiting manual approval.`;
      } catch (err) {
        if (err instanceof GeminiNotConfiguredError) {
          status = 'skipped';
          summary = 'Skipped: GEMINI_API_KEY is not configured.';
        } else {
          throw err;
        }
      }
    } else if (job.jobType === 'weekly_seo_report' || job.jobType === 'monthly_marketing_report') {
      const days = job.jobType === 'weekly_seo_report' ? 7 : 30;
      const periodEnd = new Date();
      const periodStart = new Date(periodEnd.getTime() - days * 86_400_000);
      const [
        totalOffers,
        approvedOffers,
        draftOffers,
        latestAudit,
        totalAudits,
        openRecommendations,
        approvedRecommendations,
        totalKeywords,
        totalBlogPosts,
        approvedBlogPosts,
        totalSocialPosts,
        connectedIntegrations,
      ] = await Promise.all([
        MarketingOffer.countDocuments(),
        MarketingOffer.countDocuments({ status: 'approved' }),
        MarketingOffer.countDocuments({ status: 'draft' }),
        MarketingSeoAudit.findOne().sort({ createdAt: -1 }).lean(),
        MarketingSeoAudit.countDocuments(),
        MarketingSeoRecommendation.countDocuments({ status: 'draft' }),
        MarketingSeoRecommendation.countDocuments({ status: 'approved' }),
        MarketingKeyword.countDocuments(),
        MarketingBlogPost.countDocuments(),
        MarketingBlogPost.countDocuments({ status: 'approved' }),
        MarketingSocialPost.countDocuments(),
        MarketingIntegration.countDocuments({ connected: true }),
      ]);
      const report = await MarketingReport.create({
        title:
          job.jobType === 'weekly_seo_report'
            ? `Weekly SEO Report — ${periodEnd.toISOString().slice(0, 10)}`
            : `Monthly Marketing Report — ${periodEnd.toISOString().slice(0, 7)}`,
        reportType: job.jobType === 'weekly_seo_report' ? 'weekly_seo' : 'monthly_marketing',
        periodStart,
        periodEnd,
        metrics: {
          totalOffers,
          approvedOffers,
          draftOffers,
          latestHealthScore: latestAudit?.healthScore ?? null,
          totalAudits,
          openRecommendations,
          approvedRecommendations,
          totalKeywords,
          totalBlogPosts,
          approvedBlogPosts,
          totalSocialPosts,
          connectedIntegrations,
        },
        executiveSummary: `Real database snapshot (${days}-day window). Latest SEO health: ${
          latestAudit ? `${latestAudit.healthScore}/100` : 'No audits yet'
        }. Open draft recommendations: ${openRecommendations}. Approved offers ready to export: ${approvedOffers}.`,
        highlights: [
          `${totalOffers} total offers (${approvedOffers} approved, ${draftOffers} drafts)`,
          `${totalBlogPosts} blog posts & ${totalSocialPosts} social captions in workspace`,
          `${connectedIntegrations} Google integration(s) connected`,
        ],
        actionItems: [
          openRecommendations > 0
            ? `Review ${openRecommendations} pending draft SEO recommendation(s).`
            : 'Run a read-only SEO audit to inspect live pages.',
          draftOffers > 0
            ? `Review ${draftOffers} draft offer(s) before manual export.`
            : 'Generate daily offers for upcoming seasons.',
        ],
        aiGenerated: false,
      });
      summary = `Generated report "${report.title}".`;
    } else if (job.jobType === 'content_calendar_reminders') {
      const now = new Date();
      const soon = new Date(now.getTime() + 3 * 86_400_000);
      const count = await MarketingCalendarEntry.countDocuments({
        date: { $gte: now, $lte: soon },
        status: { $in: ['planned', 'in_progress'] },
      });
      summary = `Checked next 72 hours: ${count} pending calendar item(s) due for review.`;
    } else if (job.jobType === 'keyword_monitoring') {
      const gsc = await fetchSearchConsoleMetrics(28).catch(() => null);
      if (gsc && gsc.queries.length > 0) {
        const now = new Date();
        for (const q of gsc.queries.slice(0, 20)) {
          await MarketingKeyword.updateOne(
            { term: q.query.toLowerCase() },
            {
              $set: {
                currentRankNote: `GSC pos ${q.position} | ${q.clicks} clicks / ${q.impressions} impr`,
                lastCheckedAt: now,
              },
              $setOnInsert: {
                term: q.query.toLowerCase(),
                cluster: 'Search Console',
                intent: 'commercial',
                difficultyEstimate: 'medium',
                priority: q.impressions > 50 ? 'high' : 'medium',
                status: 'tracking',
                source: 'search_console',
              },
            },
            { upsert: true },
          );
        }
        summary = `Synced ${Math.min(20, gsc.queries.length)} live queries from Google Search Console.`;
      } else {
        const cnt = await MarketingKeyword.countDocuments({ status: 'tracking' });
        await MarketingKeyword.updateMany({ status: 'tracking' }, { $set: { lastCheckedAt: new Date() } });
        summary = `Marked ${cnt} tracked keyword(s) checked. Connect GSC OAuth for live position/click sync.`;
      }
    }

    const completedAt = new Date();
    log.status = status;
    log.summary = summary;
    log.durationMs = completedAt.getTime() - startedAt.getTime();
    log.completedAt = completedAt;
    await log.save();

    job.lastRunAt = completedAt;
    job.lastStatus = status;
    await job.save();
    return { logId: log._id.toString(), status, summary };
  } catch (err) {
    const completedAt = new Date();
    const errorMessage = err instanceof Error ? err.message : 'Automation job failed';
    log.status = 'failed';
    log.summary = `Job failed: ${errorMessage}`;
    log.errorMessage = errorMessage;
    log.durationMs = completedAt.getTime() - startedAt.getTime();
    log.completedAt = completedAt;
    await log.save();

    job.lastRunAt = completedAt;
    job.lastStatus = 'failed';
    await job.save();
    throw err;
  }
}
