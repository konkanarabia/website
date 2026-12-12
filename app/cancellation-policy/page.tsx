import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['cancellation-policy'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/cancellation-policy' },
};

export default function CancellationPolicyPage() {
  return <LegalDocumentLayout slug="cancellation-policy" {...doc} />;
}
