import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['refund-policy'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/refund-policy' },
};

export default function RefundPolicyPage() {
  return <LegalDocumentLayout slug="refund-policy" {...doc} />;
}
