/**
 * Lightweight zero-dependency allow-list sanitizer for inline `isHtml` translations.
 * Permits only `<br>`, `<span>` (optional safe `class`), `<strong>`, `<b>`, `<em>`, `<i>`.
 * Everything else (scripts, event handlers, links, iframes, styles) is entity-escaped.
 */
export function sanitizeInlineHtml(input: string): string {
  const tokens: string[] = [];
  const placeholder = (tag: string) => {
    const idx = tokens.push(tag) - 1;
    return `\u0000T${idx}\u0000`;
  };
  const protectedStr = input.replace(
    /<\/?(?:br\s*\/?|strong|b|em|i|span(?:\s+class="([a-zA-Z0-9\s\-_:\[\]/#%().]+)")?)>/gi,
    (match) => {
      const lower = match.toLowerCase();
      if (lower.startsWith('<br')) return placeholder('<br />');
      if (/^<\/?(strong|b|em|i)>$/.test(lower)) return placeholder(lower);
      if (lower === '</span>') return placeholder('</span>');
      const cls = match.match(/class="([a-zA-Z0-9\s\-_:\[\]/#%().]+)"/i)?.[1];
      return placeholder(cls ? `<span class="${cls}">` : '<span>');
    },
  );
  return protectedStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\u0000T(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
}
