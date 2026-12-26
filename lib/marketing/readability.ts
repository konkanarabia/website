function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned.length <= 3) return cleaned.length > 0 ? 1 : 0;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function analyzeBlogReadability(params: {
  title: string;
  seoTitle: string;
  metaDescription: string;
  contentMarkdown: string;
  targetKeywords: string[];
  faqCount: number;
}) {
  const plain = stripMarkdown(params.contentMarkdown);
  const words = plain ? plain.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = plain
    ? plain
        .split(/[.!?]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const sentenceCount = Math.max(1, sentences.length);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

  const avgSentenceLength = wordCount > 0 ? Number((wordCount / sentenceCount).toFixed(1)) : 0;
  const rawFlesch =
    wordCount > 0
      ? 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount)
      : 0;
  const fleschReadingEase = Math.max(0, Math.min(100, Number(rawFlesch.toFixed(1))));

  let gradeLabel = 'Draft Needed';
  if (wordCount > 0) {
    if (fleschReadingEase >= 70) gradeLabel = 'Easy to Read';
    else if (fleschReadingEase >= 55) gradeLabel = 'Standard / Accessible';
    else if (fleschReadingEase >= 35) gradeLabel = 'Moderately Complex';
    else gradeLabel = 'Dense / Technical';
  }

  const lowerContent = plain.toLowerCase();
  const primaryKw = params.targetKeywords[0]?.toLowerCase() || '';
  const kwInTitle = primaryKw ? params.title.toLowerCase().includes(primaryKw) : false;
  const kwInBody = primaryKw ? lowerContent.includes(primaryKw) : false;
  const hasHeadings = /^#{2,3}\s+/m.test(params.contentMarkdown);

  return {
    wordCount,
    readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    avgSentenceLength,
    fleschReadingEase,
    gradeLabel,
    qualityChecks: [
      {
        label: 'SEO Title length (45–65 chars)',
        passed: params.seoTitle.length >= 45 && params.seoTitle.length <= 65,
        note: `${params.seoTitle.length} chars`,
      },
      {
        label: 'Meta Description length (120–160 chars)',
        passed: params.metaDescription.length >= 120 && params.metaDescription.length <= 160,
        note: `${params.metaDescription.length} chars`,
      },
      {
        label: 'Article depth (600+ words)',
        passed: wordCount >= 600,
        note: `${wordCount} words`,
      },
      {
        label: 'Structured subheadings (H2/H3)',
        passed: hasHeadings,
        note: hasHeadings ? 'Present' : 'Add ## H2 headings',
      },
      {
        label: 'Primary keyword in title & body',
        passed: Boolean(primaryKw) && kwInTitle && kwInBody,
        note: primaryKw
          ? `Title: ${kwInTitle ? 'Yes' : 'No'}, Body: ${kwInBody ? 'Yes' : 'No'}`
          : 'Add primary keyword',
      },
      {
        label: 'FAQ block included (3+ items)',
        passed: params.faqCount >= 3,
        note: `${params.faqCount} FAQs`,
      },
    ],
  };
}
