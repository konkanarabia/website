import { NextResponse, type NextRequest } from 'next/server';
import { getMarketingReadiness } from '@/lib/marketing/env';
import { guardMarketingApi, handleMarketingError } from '@/lib/marketing/security';
import { MarketingAuditLog } from '@/lib/models/marketing/MarketingAuditLog';
import { MarketingAutomationJob } from '@/lib/models/marketing/MarketingAutomationJob';
import { MarketingBlogPost } from '@/lib/models/marketing/MarketingBlogPost';
import { MarketingCalendarEntry } from '@/lib/models/marketing/MarketingCalendarEntry';
import { MarketingIntegration } from '@/lib/models/marketing/MarketingIntegration';
import { MarketingKeyword } from '@/lib/models/marketing/MarketingKeyword';
import { MarketingOffer } from '@/lib/models/marketing/MarketingOffer';
import { MarketingReport } from '@/lib/models/marketing/MarketingReport';
import { MarketingSeoAudit } from '@/lib/models/marketing/MarketingSeoAudit';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';
import { MarketingSocialPost } from '@/lib/models/marketing/MarketingSocialPost';

export async function GET(req: NextRequest) {
  const readiness = getMarketingReadiness();
  if (!readiness.mongodbConfigured) {
    return NextResponse.json({
      readiness,
      dbReady: false,
      kpis: null,
      offerStatusBreakdown: [],
      recommendationSeverityBreakdown: [],
      socialPlatformBreakdown: [],
      auditHistory: [],
      recentLogs: [],
      integrations: [],
    });
  }
  const denied = await guardMarketingApi(req, { scope: 'mkt-overview' });
  if (denied) return denied;

  try {
    const [
      totalOffers,
      draftOffers,
      reviewOffers,
      approvedOffers,
      archivedOffers,
      totalAudits,
      recentAudits,
      totalRecs,
      draftRecs,
      approvedRecs,
      recSeverities,
      totalKeywords,
      totalBlogs,
      approvedBlogs,
      totalSocial,
      socialPlatforms,
      upcomingCalendar,
      totalReports,
      activeJobs,
      integrations,
      recentLogs,
    ] = await Promise.all([
      MarketingOffer.countDocuments(),
      MarketingOffer.countDocuments({ status: 'draft' }),
      MarketingOffer.countDocuments({ status: 'review' }),
      MarketingOffer.countDocuments({ status: 'approved' }),
      MarketingOffer.countDocuments({ status: 'archived' }),
      MarketingSeoAudit.countDocuments(),
      MarketingSeoAudit.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select('targetUrl healthScore pagesCrawled recommendationsCreated createdAt')
        .lean(),
      MarketingSeoRecommendation.countDocuments(),
      MarketingSeoRecommendation.countDocuments({ status: 'draft' }),
      MarketingSeoRecommendation.countDocuments({ status: 'approved' }),
      MarketingSeoRecommendation.aggregate([
        { $match: { status: { $in: ['draft', 'approved'] } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
      MarketingKeyword.countDocuments(),
      MarketingBlogPost.countDocuments(),
      MarketingBlogPost.countDocuments({ status: 'approved' }),
      MarketingSocialPost.countDocuments(),
      MarketingSocialPost.aggregate([{ $group: { _id: '$platform', count: { $sum: 1 } } }]),
      MarketingCalendarEntry.countDocuments({
        date: { $gte: new Date() },
        status: { $in: ['planned', 'in_progress'] },
      }),
      MarketingReport.countDocuments(),
      MarketingAutomationJob.countDocuments({ enabled: true }),
      MarketingIntegration.find()
        .select('provider connected accountEmail siteUrl propertyId lastSyncedAt lastError')
        .lean(),
      MarketingAuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const latestHealthScore = recentAudits[0]?.healthScore ?? null;

    return NextResponse.json({
      readiness,
      dbReady: true,
      kpis: {
        totalOffers,
        approvedOffers,
        draftOffers,
        latestHealthScore,
        totalAudits,
        totalRecs,
        draftRecs,
        approvedRecs,
        totalKeywords,
        totalBlogs,
        approvedBlogs,
        totalSocial,
        upcomingCalendar,
        totalReports,
        activeJobs,
        connectedIntegrations: integrations.filter((i) => i.connected).length,
      },
      offerStatusBreakdown: [
        { label: 'Draft', value: draftOffers, color: '#94a3b8' },
        { label: 'Review', value: reviewOffers, color: '#d97706' },
        { label: 'Approved', value: approvedOffers, color: '#059669' },
        { label: 'Archived', value: archivedOffers, color: '#64748b' },
      ],
      recommendationSeverityBreakdown: ['critical', 'high', 'medium', 'low'].map((sev) => ({
        label: sev.toUpperCase(),
        value: recSeverities.find((s) => s._id === sev)?.count ?? 0,
        color:
          sev === 'critical'
            ? '#dc2626'
            : sev === 'high'
              ? '#ea580c'
              : sev === 'medium'
                ? '#d97706'
                : '#0284c7',
      })),
      socialPlatformBreakdown: ['instagram', 'facebook', 'linkedin', 'x', 'whatsapp'].map((p) => ({
        label:
          p === 'x'
            ? 'X'
            : p === 'whatsapp'
              ? 'WhatsApp'
              : p.charAt(0).toUpperCase() + p.slice(1),
        value: socialPlatforms.find((s) => s._id === p)?.count ?? 0,
        color:
          p === 'instagram'
            ? '#e1306c'
            : p === 'facebook'
              ? '#1877f2'
              : p === 'linkedin'
                ? '#0a66c2'
                : p === 'whatsapp'
                  ? '#16a34a'
                  : '#334155',
      })),
      auditHistory: recentAudits
        .slice()
        .reverse()
        .map((a) => ({
          label: new Date(a.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          value: a.healthScore,
          pages: a.pagesCrawled,
        })),
      integrations,
      recentLogs: recentLogs.map((l) => ({
        id: l._id.toString(),
        action: l.action,
        resource: l.resource,
        createdAt: l.createdAt,
      })),
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
