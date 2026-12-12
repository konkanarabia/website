import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['cookie-policy'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/cookie-policy' },
};

export default function CookiePolicyPage() {
  return <LegalDocumentLayout slug="cookie-policy" {...doc} />;
}
