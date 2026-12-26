import { NextResponse, type NextRequest } from 'next/server';
import { guardMarketingApi, handleMarketingError, toCsv } from '@/lib/marketing/security';
import { MarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

export async function GET(req: NextRequest) {
  const denied = await guardMarketingApi(req, { scope: 'mkt-seo-recs-export' });
  if (denied) return denied;
  try {
    const sp = req.nextUrl.searchParams;
    const format = (sp.get('format') || 'csv').toLowerCase();
    const status = sp.get('status') || 'approved';
    const filter: Record<string, unknown> = status === 'all' ? {} : { status };
    const recs = await MarketingSeoRecommendation.find(filter).sort({ severity: 1, createdAt: -1 }).lean();
    const stamp = new Date().toISOString().slice(0, 10);

    if (format === 'json') {
      return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), recs }, null, 2), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="konkanarabia-seo-recs-${stamp}.json"`,
        },
      });
    }
    if (format === 'markdown' || format === 'md') {
      const md = [
        `# KonkanArabia SEO Recommendations Pack (${status})`,
        '> Apply manually after developer/editor review. This platform never alters the live site.',
        '',
        ...recs.flatMap((r) => [
          `## [${r.severity.toUpperCase()}] ${r.issue}`,
          `- **URL:** ${r.affectedUrl}`,
          `- **Category:** ${r.category} | **Status:** ${r.status}`,
          `- **Why:** ${r.explanation}`,
          `- **Suggested Fix:** ${r.suggestedImprovement}`,
          r.optimizedTitleDraft ? `- **Draft Title:** \`${r.optimizedTitleDraft}\`` : '',
          r.optimizedMetaDraft ? `- **Draft Meta:** \`${r.optimizedMetaDraft}\`` : '',
          r.aiSolution ? `\n\`\`\`\n${r.aiSolution}\n\`\`\`` : '',
          '',
        ]),
      ].join('\n');
      return new NextResponse(md, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Content-Disposition': `attachment; filename="konkanarabia-seo-recs-${stamp}.md"`,
        },
      });
    }
    const csv = toCsv(
      ['Severity', 'Category', 'Status', 'Issue', 'Affected URL', 'Suggested Improvement', 'Draft Title', 'Draft Meta', 'AI Solution'],
      recs.map((r) => [
        r.severity,
        r.category,
        r.status,
        r.issue,
        r.affectedUrl,
        r.suggestedImprovement,
        r.optimizedTitleDraft || '',
        r.optimizedMetaDraft || '',
        r.aiSolution,
      ]),
    );
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="konkanarabia-seo-recs-${stamp}.csv"`,
      },
    });
  } catch (err) {
    return handleMarketingError(err);
  }
}
