import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { generateMarketingJson } from '@/lib/marketing/gemini';
import {
  guardMarketingApi,
  handleMarketingError,
  serializeDoc,
} from '@/lib/marketing/security';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';
import { MarketingReport } from '@/lib/models/marketing/MarketingReport';
import { MarketingSeoAudit } from '@/lib/models/marketing/MarketingSeoAudit';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';

const createSchema = z.object({
  reportType: z
    .enum(['weekly_seo', 'monthly_marketing', 'executive_snapshot', 'offer_summary'])
    .default('weekly_seo'),
  title: z.string().max(180).optional(),
  useAiSummary: z.boolean().default(false),
});

const aiSummarySchema = z.object({
  executiveSummary: z.string(),
  highlights: z.array(z.string()),
  actionItems: z.array(z.string()),
});

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-reports' });
  if (denied) return denied;
  try {
    const items = await MarketingReport.find().sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({
      items: items.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-reports-write', requireCsrf: true });
  if (denied) return denied;
  try {
    const parsed = createSchema.parse(await req.json());
    const days = parsed.reportType === 'monthly_marketing' ? 30 : 7;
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

    const metrics = {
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
    };

    let executiveSummary = `Real database snapshot (${periodStart.toISOString().slice(0, 10)} to ${periodEnd
      .toISOString()
      .slice(0, 10)}). Latest SEO health: ${
      metrics.latestHealthScore !== null ? `${metrics.latestHealthScore}/100` : 'No audits run yet'
    }. Offers: ${totalOffers} (${approvedOffers} approved, ${draftOffers} drafts). Open SEO recommendations: ${openRecommendations}.`;
    let highlights = [
      `${totalOffers} total offers (${approvedOffers} approved for manual export)`,
      `${totalBlogPosts} blog posts (${approvedBlogPosts} approved) & ${totalSocialPosts} social posts`,
      `${totalKeywords} tracked/planned SEO keywords`,
      `${connectedIntegrations} Google integration(s) connected`,
    ];
    let actionItems = [
      openRecommendations > 0
        ? `Review ${openRecommendations} pending draft SEO recommendation(s).`
        : 'Run a read-only SEO audit against konkanarabiahospitalitygroup.com.',
      draftOffers > 0
        ? `Approve or archive ${draftOffers} draft daily offer(s).`
        : 'Create or AI-generate seasonal daily offers.',
      connectedIntegrations === 0
        ? 'Connect Google Search Console & GA4 OAuth for live search/traffic metrics.'
        : 'Refresh Search Console & GA4 metrics to review trends.',
    ];
    let aiGenerated = false;

    if (parsed.useAiSummary && process.env.GEMINI_API_KEY?.trim()) {
      try {
        const { data } = await generateMarketingJson({
          prompt: `Write a crisp executive marketing report summary based ONLY on these real database metrics for KonkanArabia Hospitality & Holiday Group (do NOT invent traffic, clicks, revenue, or rankings):
${JSON.stringify(metrics, null, 2)}
Report type: ${parsed.reportType}`,
          schema: {
            type: 'object',
            properties: {
              executiveSummary: { type: 'string' },
              highlights: { type: 'array', items: { type: 'string' } },
              actionItems: { type: 'array', items: { type: 'string' } },
            },
            required: ['executiveSummary', 'highlights', 'actionItems'],
          },
          zodSchema: aiSummarySchema,
        });
        executiveSummary = data.executiveSummary;
        highlights = data.highlights;
        actionItems = data.actionItems;
        aiGenerated = true;
      } catch {
        // Gracefully keep deterministic factual summary
      }
    }

    const defaultTitle = `${parsed.reportType.replace(/_/g, ' ').toUpperCase()} — ${periodEnd
      .toISOString()
      .slice(0, 10)}`;
    const report = await MarketingReport.create({
      title: parsed.title?.trim() || defaultTitle,
      reportType: parsed.reportType,
      periodStart,
      periodEnd,
      metrics,
      executiveSummary,
      highlights,
      actionItems,
      aiGenerated,
    });

    return NextResponse.json(
      serializeDoc(report.toObject() as unknown as Record<string, unknown>),
      { status: 201 },
    );
  } catch (err) {
    return handleMarketingError(err);
  }
}
