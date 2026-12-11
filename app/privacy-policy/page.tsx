import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';

const doc = LEGAL_PAGE_CONTENT['privacy-policy'];

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPolicyPage() {
  return <LegalDocumentLayout slug="privacy-policy" {...doc} />;
}
