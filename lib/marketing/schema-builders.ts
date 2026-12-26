import { MARKETING_BRAND } from './constants';
import type { IMarketingOffice } from '@/lib/models/marketing/MarketingSettings';

export function buildLocalBusinessSchema(office: IMarketingOffice, websiteUrl?: string) {
  const baseUrl = websiteUrl || MARKETING_BRAND.targetWebsite;
  return {
    '@context': 'https://schema.org',
    '@type': office.id.includes('pednecar') ? ['AutoRental', 'TaxiService'] : 'TravelAgency',
    name: office.businessName,
    url: baseUrl,
    telephone: office.phone,
    email: office.email,
    priceRange: '₹₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: office.streetAddress,
      addressLocality: office.city,
      addressRegion: office.region,
      postalCode: office.postalCode,
      addressCountry: office.country,
    },
    openingHours: office.hours,
  };
}

export function buildFaqSchema(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items
      .filter((i) => i.question.trim() && i.answer.trim())
      .map((i) => ({
        '@type': 'Question',
        name: i.question.trim(),
        acceptedAnswer: { '@type': 'Answer', text: i.answer.trim() },
      })),
  };
}

export function buildArticleSchema(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt?: string;
  baseUrl?: string;
}) {
  const base = (params.baseUrl || MARKETING_BRAND.targetWebsite).replace(/\/+$/, '');
  const nowIso = params.publishedAt || new Date().toISOString();
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${base}/blog/${params.slug}` },
    author: { '@type': 'Organization', name: MARKETING_BRAND.brandName, url: base },
    publisher: { '@type': 'Organization', name: MARKETING_BRAND.brandName, url: base },
    datePublished: nowIso,
    dateModified: nowIso,
  };
}

export function buildOfferSchema(params: {
  title: string;
  description: string;
  price: number;
  currency: 'INR' | 'AED' | 'USD';
  validFrom: string;
  validUntil: string;
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    name: params.title,
    description: params.description,
    price: params.price,
    priceCurrency: params.currency,
    validFrom: params.validFrom,
    validThrough: params.validUntil,
    availability: 'https://schema.org/InStock',
    url: params.url || `${MARKETING_BRAND.targetWebsite}/destinations`,
    offeredBy: {
      '@type': 'TravelAgency',
      name: MARKETING_BRAND.brandName,
      url: MARKETING_BRAND.targetWebsite,
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  const base = MARKETING_BRAND.targetWebsite;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http')
        ? item.url
        : `${base}${item.url.startsWith('/') ? '' : '/'}${item.url}`,
    })),
  };
}

export function buildResortSchema(params: {
  name: string;
  description: string;
  streetAddress: string;
  city: string;
  region: string;
  phone: string;
  priceRange?: string;
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Resort',
    name: params.name,
    description: params.description,
    telephone: params.phone,
    priceRange: params.priceRange || '₹₹₹',
    url: params.url || `${MARKETING_BRAND.targetWebsite}/hospitality`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: params.streetAddress,
      addressLocality: params.city,
      addressRegion: params.region,
      addressCountry: 'IN',
    },
  };
}
