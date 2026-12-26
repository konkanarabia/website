import { normalizeHostname } from './security';
import type { ICrawledPageSummary } from '@/lib/models/marketing/MarketingSeoAudit';

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '));
}

function getAttr(tag: string, attrName: string): string | undefined {
  const re = new RegExp(
    `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`,
    'i',
  );
  const m = tag.match(re);
  if (!m) return undefined;
  return decodeHtmlEntities(m[1] ?? m[2] ?? m[3] ?? '');
}

function getMetaContent(html: string, attr: 'name' | 'property', value: string): string {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const lowerTarget = value.toLowerCase();
  for (const tag of metas) {
    const key = getAttr(tag, attr)?.toLowerCase();
    if (key === lowerTarget) {
      return getAttr(tag, 'content') ?? '';
    }
  }
  return '';
}

function getCanonicalUrl(html: string): string {
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of links) {
    const rel = getAttr(tag, 'rel')?.toLowerCase() ?? '';
    if (rel.split(/\s+/).includes('canonical')) {
      return getAttr(tag, 'href') ?? '';
    }
  }
  return '';
}

export function extractSitemapUrls(xml: string): string[] {
  const urls: string[] = [];
  const re = /<loc\b[^>]*>([\s\S]*?)<\/loc>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    const val = decodeHtmlEntities(m[1].replace(/<!\[CDATA\[|\]\]>/g, ''));
    if (val) urls.push(val);
  }
  return urls;
}

export function parseHtmlSeoSignals(
  html: string,
  url: string,
  statusCode: number,
  loadTimeMs: number,
): {
  summary: ICrawledPageSummary;
  discoveredInternalLinks: string[];
  allLinks: string[];
} {
  const parsedUrl = new URL(url);
  const targetHost = normalizeHostname(parsedUrl.hostname);

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
  const metaDescription = getMetaContent(html, 'name', 'description');
  const canonicalUrl = getCanonicalUrl(html);
  const robotsMeta = getMetaContent(html, 'name', 'robots');
  const hasOgTitle = Boolean(getMetaContent(html, 'property', 'og:title'));
  const hasOgDescription = Boolean(getMetaContent(html, 'property', 'og:description'));
  const hasOgImage = Boolean(getMetaContent(html, 'property', 'og:image'));
  const hasTwitterCard = Boolean(getMetaContent(html, 'name', 'twitter:card'));

  // Remove script/style/noscript for body heading/text analysis
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ');

  // Extract headings
  const headingRe = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const h1Texts: string[] = [];
  const headingIssues: string[] = [];
  let prevLevel = 0;
  let hm: RegExpExecArray | null;
  while ((hm = headingRe.exec(cleaned)) !== null) {
    const level = Number(hm[1].slice(1));
    const text = stripTags(hm[2]);
    if (level === 1 && text) h1Texts.push(text);
    if (prevLevel > 0 && level > prevLevel + 1) {
      headingIssues.push(`Skipped heading level H${prevLevel} → H${level}`);
    }
    prevLevel = level;
  }
  if (h1Texts.length === 0) headingIssues.unshift('Missing H1 heading');
  if (h1Texts.length > 1) headingIssues.unshift(`Multiple H1 headings (${h1Texts.length})`);

  // Images
  const imgTags = cleaned.match(/<img\b[^>]*>/gi) ?? [];
  let missingAltCount = 0;
  for (const tag of imgTags) {
    const alt = getAttr(tag, 'alt');
    if (alt === undefined || alt.trim() === '') missingAltCount += 1;
  }

  // Links
  const anchorTags = cleaned.match(/<a\b[^>]*>/gi) ?? [];
  const discoveredInternalLinks = new Set<string>();
  const allLinks = new Set<string>();
  let internalLinkCount = 0;
  let externalLinkCount = 0;

  for (const tag of anchorTags) {
    const rawHref = (getAttr(tag, 'href') ?? '').trim();
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:')
    ) {
      continue;
    }
    try {
      const resolved = new URL(rawHref, parsedUrl);
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue;
      resolved.hash = '';
      const cleanHref = resolved.toString();
      allLinks.add(cleanHref);
      if (normalizeHostname(resolved.hostname) === targetHost) {
        internalLinkCount += 1;
        if (
          !/\.(pdf|jpg|jpeg|png|webp|gif|svg|css|js|ico|zip|mp4)$/i.test(resolved.pathname) &&
          !resolved.pathname.startsWith('/api/') &&
          !resolved.pathname.startsWith('/admin/') &&
          !resolved.pathname.startsWith('/portal/') &&
          !resolved.pathname.startsWith('/employee/') &&
          !resolved.pathname.startsWith('/partner/')
        ) {
          discoveredInternalLinks.add(cleanHref);
        }
      } else {
        externalLinkCount += 1;
      }
    } catch {
      // ignore invalid URL
    }
  }

  // JSON-LD schema types
  const schemaTypes = new Set<string>();
  const ldRe = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = ldRe.exec(html)) !== null) {
    const raw = lm[1].trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const collect = (node: unknown) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        const rec = node as Record<string, unknown>;
        if (typeof rec['@type'] === 'string') schemaTypes.add(rec['@type']);
        else if (Array.isArray(rec['@type'])) {
          rec['@type'].forEach((t) => typeof t === 'string' && schemaTypes.add(t));
        }
        if (Array.isArray(rec['@graph'])) rec['@graph'].forEach(collect);
      };
      collect(parsed);
    } catch {
      schemaTypes.add('InvalidJSONLD');
    }
  }

  const bodyMatch = cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = stripTags(bodyMatch ? bodyMatch[1] : cleaned);
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;

  return {
    summary: {
      url,
      statusCode,
      title,
      titleLength: title.length,
      metaDescription,
      metaDescriptionLength: metaDescription.length,
      canonicalUrl,
      robotsMeta,
      hasOgTitle,
      hasOgDescription,
      hasOgImage,
      hasTwitterCard,
      h1Count: h1Texts.length,
      h1Texts: h1Texts.slice(0, 5),
      headingIssues: Array.from(new Set(headingIssues)).slice(0, 6),
      imageCount: imgTags.length,
      missingAltCount,
      internalLinkCount,
      externalLinkCount,
      brokenLinks: [],
      schemaTypes: Array.from(schemaTypes),
      wordCount,
      loadTimeMs,
    },
    discoveredInternalLinks: Array.from(discoveredInternalLinks),
    allLinks: Array.from(allLinks),
  };
}
