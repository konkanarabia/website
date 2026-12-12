import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['disclaimer'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/disclaimer' },
};

export default function DisclaimerPage() {
  return <LegalDocumentLayout slug="disclaimer" {...doc} />;
}
