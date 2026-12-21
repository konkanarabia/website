import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';
import { getSiteContentSection } from '@/lib/site-content';
import type { LegalPoliciesMap } from '@/lib/site-content-defaults';

const fallbackDoc = LEGAL_PAGE_CONTENT['terms-and-conditions'];

export const metadata: Metadata = {
  title: fallbackDoc.title,
  description: fallbackDoc.description,
  alternates: { canonical: '/terms-and-conditions' },
};

export default async function TermsAndConditionsPage() {
  const policies = await getSiteContentSection<LegalPoliciesMap>('legalPolicies');
  const doc = policies['terms-and-conditions'] ?? fallbackDoc;
  return <LegalDocumentLayout slug="terms-and-conditions" {...doc} />;
}
