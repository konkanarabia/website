import { describe, expect, it } from 'vitest';
import { extractSitemapUrls, parseHtmlSeoSignals } from '@/lib/marketing/html-parser';
import { analyzeBlogReadability } from '@/lib/marketing/readability';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildLocalBusinessSchema,
  buildOfferSchema,
} from '@/lib/marketing/schema-builders';
import {
  assertSafePublicUrl,
  csvCell,
  escapeRegex,
  safeJsonLdString,
  slugify,
  timingSafeEqualStr,
  toCsv,
} from '@/lib/marketing/security';
import { DEFAULT_OFFICES } from '@/lib/marketing/constants';
import { signOAuthStateCookie, verifyOAuthStateCookie } from '@/lib/marketing/google';
import { isCronJobDue } from '@/lib/marketing/automation';

describe('AI Marketing SEO HTML parser', () => {
  it('extracts title, meta, canonical, OG tags, headings, alt text, links, and JSON-LD', () => {
    const html = `<!doctype html>
<html>
<head>
  <title>KonkanArabia Devbag Resort | Coastal Stays</title>
  <meta name="description" content="Book Konkan beach resorts and PedneCar Goa taxis with KonkanArabia." />
  <link rel="canonical" href="https://konkanarabiahospitalitygroup.com/hospitality" />
  <meta property="og:title" content="Devbag Resort" />
  <meta property="og:image" content="https://konkanarabiahospitalitygroup.com/img.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Resort","name":"Devbag"}</script>
</head>
<body>
  <h1>Devbag Coastal Retreat</h1>
  <h3>Skipped Level Heading</h3>
  <img src="/a.jpg" alt="Beach view" />
  <img src="/b.jpg" />
  <a href="/destinations">Destinations</a>
  <a href="https://example.com">External</a>
</body>
</html>`;

    const res = parseHtmlSeoSignals(
      html,
      'https://konkanarabiahospitalitygroup.com/hospitality',
      200,
      142,
    );

    expect(res.summary.title).toBe('KonkanArabia Devbag Resort | Coastal Stays');
    expect(res.summary.metaDescriptionLength).toBeGreaterThan(30);
    expect(res.summary.canonicalUrl).toBe('https://konkanarabiahospitalitygroup.com/hospitality');
    expect(res.summary.hasOgTitle).toBe(true);
    expect(res.summary.hasOgImage).toBe(true);
    expect(res.summary.hasTwitterCard).toBe(true);
    expect(res.summary.h1Count).toBe(1);
    expect(res.summary.headingIssues.some((i) => i.includes('H1 → H3'))).toBe(true);
    expect(res.summary.imageCount).toBe(2);
    expect(res.summary.missingAltCount).toBe(1);
    expect(res.summary.internalLinkCount).toBe(1);
    expect(res.summary.externalLinkCount).toBe(1);
    expect(res.summary.schemaTypes).toContain('Resort');
    expect(res.discoveredInternalLinks).toContain('https://konkanarabiahospitalitygroup.com/destinations');
  });

  it('extracts sitemap.xml URLs including CDATA entries', () => {
    const xml = `<urlset>
      <url><loc>https://konkanarabiahospitalitygroup.com/</loc></url>
      <url><loc><![CDATA[https://konkanarabiahospitalitygroup.com/pednecar]]></loc></url>
    </urlset>`;
    expect(extractSitemapUrls(xml)).toEqual([
      'https://konkanarabiahospitalitygroup.com/',
      'https://konkanarabiahospitalitygroup.com/pednecar',
    ]);
  });
});

describe('AI Marketing security & sanitization', () => {
  it('blocks SSRF targets (localhost, private IPs, credentials, non-http protocols)', () => {
    expect(() => assertSafePublicUrl('http://localhost:3000')).toThrow();
    expect(() => assertSafePublicUrl('http://127.0.0.1/secret')).toThrow();
    expect(() => assertSafePublicUrl('http://169.254.169.254/latest/meta-data')).toThrow();
    expect(() => assertSafePublicUrl('http://192.168.1.5')).toThrow();
    expect(() => assertSafePublicUrl('http://10.0.0.1')).toThrow();
    expect(() => assertSafePublicUrl('file:///etc/passwd')).toThrow();
    expect(() => assertSafePublicUrl('https://user:pass@konkanarabiahospitalitygroup.com')).toThrow();
  });

  it('enforces allowed audit domain allowlist', () => {
    const ok = assertSafePublicUrl('https://www.konkanarabiahospitalitygroup.com/about', [
      'konkanarabiahospitalitygroup.com',
    ]);
    expect(ok.hostname).toBe('www.konkanarabiahospitalitygroup.com');
    expect(() =>
      assertSafePublicUrl('https://evil.example.com/', ['konkanarabiahospitalitygroup.com']),
    ).toThrow();
  });

  it('neutralizes CSV formula injection and quotes commas properly', () => {
    expect(csvCell('=CMD|"/c calc"!A0')).toBe(`"'=CMD|""/c calc""!A0"`);
    expect(csvCell('+1+1')).toBe("'+1+1");
    expect(csvCell('Konkan, Goa')).toBe('"Konkan, Goa"');
    const csv = toCsv(['A', 'B'], [['=SUM(A1)', 'Safe']]);
    expect(csv).toBe("\uFEFFA,B\r\n'=SUM(A1),Safe");
  });

  it('signs and verifies OAuth state cookies bound to session hash and rejects tampering', () => {
    const prev = process.env.ADMIN_TOKEN_SECRET;
    process.env.ADMIN_TOKEN_SECRET = 'test-oauth-signing-secret-12345';
    try {
      const signed = signOAuthStateCookie('state-abc', 'sidhash-xyz', 60_000);
      expect(verifyOAuthStateCookie(signed)).toEqual({
        state: 'state-abc',
        sidHash: 'sidhash-xyz',
      });
      expect(verifyOAuthStateCookie(`${signed}tamper`)).toBeNull();
      const expired = signOAuthStateCookie('state-abc', 'sidhash-xyz', -1000);
      expect(verifyOAuthStateCookie(expired)).toBeNull();
    } finally {
      process.env.ADMIN_TOKEN_SECRET = prev;
    }
  });

  it('escapes HTML script breakouts in JSON-LD and regex metacharacters', () => {
    expect(safeJsonLdString({ title: '</script><script>alert(1)</script>' })).not.toContain('</script>');
    expect(escapeRegex('a+b*c?')).toBe('a\\+b\\*c\\?');
    expect(slugify('Goa & Konkan — Summer 2027!')).toBe('goa-konkan-summer-2027');
    expect(timingSafeEqualStr('secret123', 'secret123')).toBe(true);
    expect(timingSafeEqualStr('secret123', 'secret124')).toBe(false);
  });
});

describe('Blog readability & Schema.org builders', () => {
  it('scores readability and 6-point SEO quality checks', () => {
    const res = analyzeBlogReadability({
      title: 'Best Time for Devbag Beach Resort Holidays',
      seoTitle: 'Best Time for Devbag Beach Resort Holidays | KonkanArabia',
      metaDescription:
        'Plan your Malvan and Devbag beach resort holiday from Navi Mumbai with verified stays, coastal seafood tips, and PedneCar airport transfers.',
      contentMarkdown: '## Overview\n\nDevbag offers calm beaches and fresh coastal food. Families love relaxing here during winter months. Book early for clean sea-facing rooms.\n\n## Tips\n\nCarry light cotton clothes.',
      targetKeywords: ['Devbag Beach Resort'],
      faqCount: 3,
    });
    expect(res.wordCount).toBeGreaterThan(20);
    expect(res.qualityChecks).toHaveLength(6);
    expect(res.qualityChecks.find((q) => q.label.includes('SEO Title'))?.passed).toBe(true);
    expect(res.qualityChecks.find((q) => q.label.includes('FAQ'))?.passed).toBe(true);
  });

  it('builds valid Schema.org JSON-LD objects', () => {
    const lb = buildLocalBusinessSchema(DEFAULT_OFFICES[1]);
    expect(lb['@type']).toEqual(['AutoRental', 'TaxiService']);
    expect(buildFaqSchema([{ question: 'Q?', answer: 'A.' }]).mainEntity).toHaveLength(1);
    expect(buildArticleSchema({ title: 'T', description: 'D', slug: 's' })['@type']).toBe('Article');
    expect(
      buildOfferSchema({
        title: 'Goa',
        description: 'Trip',
        price: 7200,
        currency: 'INR',
        validFrom: '2026-12-01',
        validUntil: '2026-12-31',
      }).priceCurrency,
    ).toBe('INR');
    expect(buildBreadcrumbSchema([{ name: 'Home', url: '/' }]).itemListElement).toHaveLength(1);
  });

  it('evaluates daily UTC cron cadence and skips same-day duplicate runs', () => {
    // 2026-12-28 is a Monday; 2027-01-01 is a Friday (1st of month).
    const monday = new Date('2026-12-28T03:00:00Z');
    const tuesday = new Date('2026-12-29T03:00:00Z');
    const wednesday = new Date('2026-12-30T03:00:00Z');
    const firstOfMonth = new Date('2027-01-01T03:00:00Z');

    // Daily job
    expect(isCronJobDue('0 6 * * *', null, monday).due).toBe(true);
    expect(isCronJobDue('0 6 * * *', new Date('2026-12-28T01:00:00Z'), monday).due).toBe(false);
    expect(isCronJobDue('0 6 * * *', monday, tuesday).due).toBe(true);

    // Weekly Monday job & Wednesday job
    expect(isCronJobDue('0 9 * * 1', null, monday).due).toBe(true);
    expect(isCronJobDue('0 9 * * 1', null, tuesday).due).toBe(false);
    expect(isCronJobDue('0 7 * * 3', null, wednesday).due).toBe(true);
    expect(isCronJobDue('0 7 * * 3', null, monday).due).toBe(false);

    // Monthly 1st job
    expect(isCronJobDue('0 9 1 * *', null, firstOfMonth).due).toBe(true);
    expect(isCronJobDue('0 9 1 * *', null, monday).due).toBe(false);

    // Sunday = 7 alias and ranges/lists
    const sunday = new Date('2026-12-27T03:00:00Z');
    expect(isCronJobDue('0 9 * * 7', null, sunday).due).toBe(true);
    expect(isCronJobDue('0 9 * * 1-5', null, monday).due).toBe(true);
    expect(isCronJobDue('0 9 * * 1-5', null, sunday).due).toBe(false);
  });
});
