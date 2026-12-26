import { extractSitemapUrls, parseHtmlSeoSignals } from './html-parser';
import { assertSafePublicUrl } from './security';
import type {
  ICrawledPageSummary,
  IMarketingSeoAudit,
} from '@/lib/models/marketing/MarketingSeoAudit';
import type { IMarketingSeoRecommendation } from '@/lib/models/marketing/MarketingSeoRecommendation';

const USER_AGENT =
  'KonkanArabia-AI-Marketing-Auditor/1.0 (+read-only; https://konkanarabiahospitalitygroup.com)';

async function safeFetch(url: string, timeoutMs = 10_000, method: 'GET' | 'HEAD' = 'GET') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method,
      headers: {
        'User-Agent': USER_AGENT,
        Accept:
          method === 'GET' ? 'text/html,application/xml,text/plain;q=0.9,*/*;q=0.8' : '*/*',
      },
      redirect: 'follow',
      signal: controller.signal,
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPublicPageSnapshot(url: string) {
  const safe = assertSafePublicUrl(url);
  const start = Date.now();
  const res = await safeFetch(safe.toString(), 12_000, 'GET');
  const loadTimeMs = Date.now() - start;
  const html = (await res.text()).slice(0, 1_500_000);
  return parseHtmlSeoSignals(html, safe.toString(), res.status, loadTimeMs);
}

type DraftRecInput = Omit<IMarketingSeoRecommendation, 'createdAt' | 'updatedAt'>;

export async function runReadOnlySeoAudit(options: {
  targetUrl: string;
  allowedDomains: string[];
  maxPages: number;
  checkBrokenLinks: boolean;
  triggeredBy: string;
}): Promise<{
  audit: Omit<IMarketingSeoAudit, 'createdAt' | 'updatedAt'>;
  recommendations: DraftRecInput[];
}> {
  const startedAt = new Date();
  const safeRoot = assertSafePublicUrl(options.targetUrl, options.allowedDomains);
  const origin = safeRoot.origin;
  const maxPages = Math.min(25, Math.max(1, options.maxPages));

  let robotsTxt: IMarketingSeoAudit['robotsTxt'] = {
    accessible: false,
    hasSitemapDirective: false,
  };
  try {
    const res = await safeFetch(`${origin}/robots.txt`, 8000, 'GET');
    const text = res.ok ? (await res.text()).slice(0, 2000) : '';
    robotsTxt = {
      accessible: res.ok,
      statusCode: res.status,
      hasSitemapDirective: /sitemap:/i.test(text),
      excerpt: text.slice(0, 600) || undefined,
    };
  } catch {
    robotsTxt = { accessible: false, hasSitemapDirective: false };
  }

  let sitemapXml: IMarketingSeoAudit['sitemapXml'] = {
    accessible: false,
    urlCount: 0,
    sampleUrls: [],
  };
  const sitemapQueue: string[] = [];
  try {
    const res = await safeFetch(`${origin}/sitemap.xml`, 8000, 'GET');
    if (res.ok) {
      const xml = (await res.text()).slice(0, 500_000);
      const locs = extractSitemapUrls(xml);
      sitemapXml = {
        accessible: true,
        statusCode: res.status,
        urlCount: locs.length,
        sampleUrls: locs.slice(0, 15),
      };
      for (const loc of locs.slice(0, maxPages)) {
        try {
          assertSafePublicUrl(loc, options.allowedDomains);
          sitemapQueue.push(loc);
        } catch {
          // ignore off-domain entries
        }
      }
    } else {
      sitemapXml = { accessible: false, statusCode: res.status, urlCount: 0, sampleUrls: [] };
    }
  } catch {
    sitemapXml = { accessible: false, urlCount: 0, sampleUrls: [] };
  }

  const queue: string[] = [safeRoot.toString(), ...sitemapQueue];
  const visited = new Set<string>();
  const pages: ICrawledPageSummary[] = [];
  const brokenLinkCache = new Map<string, number | string | null>();

  while (queue.length > 0 && pages.length < maxPages) {
    const nextUrl = queue.shift()!;
    const key = nextUrl.replace(/\/$/, '');
    if (visited.has(key)) continue;
    visited.add(key);

    try {
      const safeTarget = assertSafePublicUrl(nextUrl, options.allowedDomains);
      const start = Date.now();
      const res = await safeFetch(safeTarget.toString(), 10_000, 'GET');
      const loadTimeMs = Date.now() - start;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) continue;
      const html = (await res.text()).slice(0, 1_500_000);
      const { summary, discoveredInternalLinks, allLinks } = parseHtmlSeoSignals(
        html,
        safeTarget.toString(),
        res.status,
        loadTimeMs,
      );

      if (options.checkBrokenLinks) {
        for (const linkUrl of allLinks.slice(0, 8)) {
          if (brokenLinkCache.has(linkUrl)) {
            const cached = brokenLinkCache.get(linkUrl);
            if (cached !== null && cached !== undefined) {
              summary.brokenLinks.push({ url: linkUrl, status: cached });
            }
            continue;
          }
          try {
            assertSafePublicUrl(linkUrl);
            const checkRes = await safeFetch(linkUrl, 4500, 'HEAD');
            if (checkRes.status >= 400 && checkRes.status !== 405 && checkRes.status !== 403) {
              brokenLinkCache.set(linkUrl, checkRes.status);
              summary.brokenLinks.push({ url: linkUrl, status: checkRes.status });
            } else {
              brokenLinkCache.set(linkUrl, null);
            }
          } catch {
            brokenLinkCache.set(linkUrl, 'unreachable');
            summary.brokenLinks.push({ url: linkUrl, status: 'unreachable' });
          }
        }
      }

      pages.push(summary);
      for (const link of discoveredInternalLinks) {
        const k = link.replace(/\/$/, '');
        if (!visited.has(k) && queue.length < maxPages * 4) queue.push(link);
      }
    } catch (err) {
      pages.push({
        url: nextUrl,
        statusCode: 0,
        title: '',
        titleLength: 0,
        metaDescription: '',
        metaDescriptionLength: 0,
        canonicalUrl: '',
        robotsMeta: '',
        hasOgTitle: false,
        hasOgDescription: false,
        hasOgImage: false,
        hasTwitterCard: false,
        h1Count: 0,
        h1Texts: [],
        headingIssues: [],
        imageCount: 0,
        missingAltCount: 0,
        internalLinkCount: 0,
        externalLinkCount: 0,
        brokenLinks: [],
        schemaTypes: [],
        wordCount: 0,
        loadTimeMs: 0,
        error: err instanceof Error ? err.message : 'Failed to fetch URL',
      });
    }
  }

  const titleCounts = new Map<string, number>();
  const descCounts = new Map<string, number>();
  for (const p of pages) {
    if (p.error) continue;
    if (p.title) titleCounts.set(p.title.toLowerCase(), (titleCounts.get(p.title.toLowerCase()) || 0) + 1);
    if (p.metaDescription) {
      const k = p.metaDescription.toLowerCase();
      descCounts.set(k, (descCounts.get(k) || 0) + 1);
    }
  }

  const recommendations: DraftRecInput[] = [];
  const pushRec = (r: Omit<DraftRecInput, 'status'>) => recommendations.push({ ...r, status: 'draft' });

  if (!robotsTxt.accessible) {
    pushRec({
      category: 'technical',
      issue: 'robots.txt is not accessible',
      affectedUrl: `${origin}/robots.txt`,
      severity: 'high',
      explanation: 'Search engines rely on robots.txt to discover crawl rules and your sitemap.',
      suggestedImprovement: 'Ensure /robots.txt returns HTTP 200 and includes a Sitemap directive.',
      aiSolution: `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nSitemap: ${origin}/sitemap.xml`,
    });
  } else if (!robotsTxt.hasSitemapDirective) {
    pushRec({
      category: 'technical',
      issue: 'robots.txt missing Sitemap directive',
      affectedUrl: `${origin}/robots.txt`,
      severity: 'medium',
      explanation: 'Declaring the sitemap speeds up discovery of updated packages and blog posts.',
      suggestedImprovement: `Add "Sitemap: ${origin}/sitemap.xml" to robots.txt.`,
      aiSolution: `Sitemap: ${origin}/sitemap.xml`,
    });
  }

  if (!sitemapXml.accessible || sitemapXml.urlCount === 0) {
    pushRec({
      category: 'technical',
      issue: 'sitemap.xml missing or empty',
      affectedUrl: `${origin}/sitemap.xml`,
      severity: 'high',
      explanation: 'A populated XML sitemap helps search engines index all destination and hospitality pages.',
      suggestedImprovement: 'Ensure app/sitemap.ts outputs valid XML <urlset> with canonical URLs.',
      aiSolution: 'Verify sitemap output in a browser and submit to Google Search Console.',
    });
  }

  let missingTitles = 0;
  let duplicateTitles = 0;
  let missingMetaDescriptions = 0;
  let duplicateMetaDescriptions = 0;
  let missingH1 = 0;
  let multipleH1 = 0;
  let headingSkips = 0;
  let missingAltImages = 0;
  let missingCanonical = 0;
  let brokenLinksCount = 0;
  let missingSchemaPages = 0;

  for (const p of pages) {
    if (p.error) continue;

    if (!p.title) {
      missingTitles += 1;
      pushRec({
        category: 'metadata',
        issue: 'Missing <title> tag',
        affectedUrl: p.url,
        severity: 'critical',
        explanation: 'Page titles are a top ranking signal and strongly affect search CTR.',
        suggestedImprovement: 'Add a unique 45–60 char title with the target keyword and brand.',
        aiSolution: 'Generate a draft title inside AI SEO Optimisation before manual implementation.',
      });
    } else if ((titleCounts.get(p.title.toLowerCase()) || 0) > 1) {
      duplicateTitles += 1;
      pushRec({
        category: 'metadata',
        issue: `Duplicate <title>: "${p.title.slice(0, 65)}"`,
        affectedUrl: p.url,
        severity: 'high',
        explanation: 'Duplicate titles split ranking relevance across URLs.',
        suggestedImprovement: 'Write a unique title describing this specific destination or division.',
        aiSolution: `Tailor the title uniquely for ${new URL(p.url).pathname}.`,
      });
    } else if (p.titleLength > 65 || p.titleLength < 25) {
      pushRec({
        category: 'metadata',
        issue: `Suboptimal title length (${p.titleLength} chars)`,
        affectedUrl: p.url,
        severity: 'low',
        explanation: 'Titles shorter than 25 or longer than 65 chars may underperform or truncate in SERPs.',
        suggestedImprovement: 'Target 45–60 characters; avoid duplicating "| KonkanArabia" twice.',
        aiSolution: `Current title: "${p.title}"`,
      });
    }

    if (!p.metaDescription) {
      missingMetaDescriptions += 1;
      pushRec({
        category: 'metadata',
        issue: 'Missing meta description',
        affectedUrl: p.url,
        severity: 'medium',
        explanation: 'Missing descriptions let Google pull arbitrary snippet text, often reducing CTR.',
        suggestedImprovement: 'Draft a compelling 135–155 char summary with location + CTA.',
        aiSolution: 'Use AI SEO Optimisation → Generate Metadata Draft for this URL.',
      });
    } else if ((descCounts.get(p.metaDescription.toLowerCase()) || 0) > 1) {
      duplicateMetaDescriptions += 1;
      pushRec({
        category: 'metadata',
        issue: 'Duplicate meta description',
        affectedUrl: p.url,
        severity: 'medium',
        explanation: 'Identical meta descriptions weaken search snippet uniqueness.',
        suggestedImprovement: 'Differentiate descriptions per destination, resort, or service page.',
        aiSolution: `Draft a unique 145-character summary for ${new URL(p.url).pathname}.`,
      });
    }

    if (!p.canonicalUrl) {
      missingCanonical += 1;
      pushRec({
        category: 'canonical',
        issue: 'Missing canonical URL tag',
        affectedUrl: p.url,
        severity: 'medium',
        explanation: 'Canonical tags protect against duplicate URL variants from tracking parameters.',
        suggestedImprovement: `Add <link rel="canonical" href="${p.url}" /> to page metadata.`,
        aiSolution: `<link rel="canonical" href="${p.url}" />`,
      });
    }

    if (p.h1Count === 0) {
      missingH1 += 1;
      pushRec({
        category: 'headings',
        issue: 'Missing H1 heading',
        affectedUrl: p.url,
        severity: 'high',
        explanation: 'A clear H1 anchors topical relevance and improves screen-reader navigation.',
        suggestedImprovement: 'Ensure the page displays one semantic <h1> with the main keyword.',
        aiSolution: 'Promote the hero title to <h1> after manual review.',
      });
    } else if (p.h1Count > 1) {
      multipleH1 += 1;
      pushRec({
        category: 'headings',
        issue: `Multiple H1 headings (${p.h1Count})`,
        affectedUrl: p.url,
        severity: 'low',
        explanation: 'Multiple H1 tags dilute document outline clarity.',
        suggestedImprovement: 'Keep one H1 and convert secondary banners to H2.',
        aiSolution: `Detected H1s: ${p.h1Texts.slice(0, 3).join(' | ')}`,
      });
    }

    if (p.headingIssues.some((i) => i.startsWith('Skipped'))) {
      headingSkips += 1;
      pushRec({
        category: 'headings',
        issue: 'Skipped heading hierarchy level',
        affectedUrl: p.url,
        severity: 'low',
        explanation: p.headingIssues.filter((i) => i.startsWith('Skipped')).join('; '),
        suggestedImprovement: 'Keep sequential H1 → H2 → H3 nesting.',
        aiSolution: 'Adjust skipped subheading tags during next manual content polish.',
      });
    }

    if (p.missingAltCount > 0) {
      missingAltImages += p.missingAltCount;
      pushRec({
        category: 'images',
        issue: `${p.missingAltCount} image(s) missing alt text`,
        affectedUrl: p.url,
        severity: 'medium',
        explanation: 'Alt text supports accessibility and Google Images discovery.',
        suggestedImprovement: 'Add concise descriptive alt text mentioning destination, resort, or fleet.',
        aiSolution: 'Example: alt="PedneCar Toyota Rumion airport taxi transfer Goa".',
      });
    }

    if (p.schemaTypes.length === 0) {
      missingSchemaPages += 1;
      pushRec({
        category: 'schema',
        issue: 'No Schema.org JSON-LD detected',
        affectedUrl: p.url,
        severity: 'medium',
        explanation: 'Structured data enables rich results (FAQs, Breadcrumbs, LocalBusiness, Offers).',
        suggestedImprovement: 'Build JSON-LD in Schema Markup Generator and review before adding.',
        aiSolution: 'Recommended: TravelAgency, Resort, Offer, FAQPage, or BreadcrumbList.',
      });
    }

    if (p.brokenLinks.length > 0) {
      brokenLinksCount += p.brokenLinks.length;
      pushRec({
        category: 'links',
        issue: `${p.brokenLinks.length} potentially broken link(s)`,
        affectedUrl: p.url,
        severity: 'high',
        explanation: `Flagged links: ${p.brokenLinks.map((b) => `${b.url} (${b.status})`).join(', ')}`,
        suggestedImprovement: 'Manually verify flagged URLs and fix/redirect dead targets.',
        aiSolution: 'Note: some external servers block HEAD requests; verify in browser.',
      });
    }
  }

  const validPages = pages.filter((p) => !p.error).length;
  let penalty = 0;
  if (!robotsTxt.accessible) penalty += 10;
  if (!sitemapXml.accessible) penalty += 12;
  penalty += missingTitles * 8;
  penalty += duplicateTitles * 5;
  penalty += missingMetaDescriptions * 4;
  penalty += duplicateMetaDescriptions * 3;
  penalty += missingH1 * 5;
  penalty += multipleH1 * 2;
  penalty += Math.min(15, missingAltImages * 1.5);
  penalty += missingCanonical * 3;
  penalty += brokenLinksCount * 6;
  penalty += missingSchemaPages * 3;

  const healthScore =
    validPages === 0
      ? 0
      : Math.max(0, Math.min(100, Math.round(100 - penalty / Math.max(1, validPages / 3))));

  return {
    audit: {
      targetUrl: safeRoot.toString(),
      status: 'completed',
      pagesCrawled: pages.length,
      maxPages,
      checkBrokenLinks: options.checkBrokenLinks,
      healthScore,
      summary: {
        missingTitles,
        duplicateTitles,
        missingMetaDescriptions,
        duplicateMetaDescriptions,
        missingH1,
        multipleH1,
        headingSkips,
        missingAltImages,
        missingCanonical,
        brokenLinksCount,
        missingSchemaPages,
      },
      robotsTxt,
      sitemapXml,
      pages,
      recommendationsCreated: recommendations.length,
      triggeredBy: options.triggeredBy,
      startedAt,
      completedAt: new Date(),
    },
    recommendations,
  };
}
