import type { Metadata } from 'next';
import LegalDocumentLayout from '@/components/site/LegalDocumentLayout';
import { LEGAL_PAGE_CONTENT } from '@/lib/legal-content';
import { getSiteContentSection } from '@/lib/site-content';
import type { LegalPoliciesMap } from '@/lib/site-content-defaults';

const fallbackDoc = LEGAL_PAGE_CONTENT['privacy-policy'];

export const metadata: Metadata = {
  title: fallbackDoc.title,
  description: fallbackDoc.description,
  alternates: { canonical: '/privacy-policy' },
};

export default async function PrivacyPolicyPage() {
  const policies = await getSiteContentSection<LegalPoliciesMap>('legalPolicies');
  const doc = policies['privacy-policy'] ?? fallbackDoc;
  return <LegalDocumentLayout slug="privacy-policy" {...doc} />;
}
