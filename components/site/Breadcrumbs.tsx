import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { getBreadcrumbSchema } from '@/lib/structured-data';
import { jsonLd } from '@/lib/json-ld';
import { SITE_BASE_URL } from '@/lib/corporate-data';
import TranslatedText from '@/components/TranslatedText';

export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: 'light' | 'dark';
}

export default function Breadcrumbs({ items, variant = 'light' }: BreadcrumbsProps) {
  const fullItems = [{ label: 'Home', href: '/' }, ...items];
  const schemaItems = fullItems.map((item) => ({
    name: item.label,
    url: item.href.startsWith('http') ? item.href : `${SITE_BASE_URL}${item.href}`,
  }));

  const isDark = variant === 'dark';

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getBreadcrumbSchema(schemaItems)),
        }}
      />
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol
          className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium ${
            isDark ? 'text-slate-200/90' : 'text-slate-500'
          }`}
        >
          {fullItems.map((item, idx) => {
            const isLast = idx === fullItems.length - 1;
            return (
              <li key={`${idx}-${item.href}-${item.label}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <ChevronRight
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isDark ? 'text-amber-300/80' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className={`font-semibold ${isDark ? 'text-amber-300' : 'text-[#004e7c]'}`}
                  >
                    <TranslatedText text={item.label} />
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 transition-colors ${
                      isDark
                        ? 'hover:text-white'
                        : 'hover:text-[#0066a1]'
                    }`}
                  >
                    {idx === 0 && <Home className="h-3.5 w-3.5" aria-hidden="true" />}
                    <TranslatedText text={item.label} />
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
