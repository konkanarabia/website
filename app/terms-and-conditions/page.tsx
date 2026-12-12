import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['terms-and-conditions'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/terms-and-conditions' },
};

export default function TermsAndConditionsPage() {
  return <LegalDocumentLayout slug="terms-and-conditions" {...doc} />;
}
