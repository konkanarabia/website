import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['franchise-terms'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/franchise-terms' },
};

export default function FranchiseTermsPage() {
  return <LegalDocumentLayout slug="franchise-terms" {...doc} />;
}
