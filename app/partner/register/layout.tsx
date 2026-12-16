import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Partner & Vendor Registration',
  description: 'Register your hotel, resort, fleet, or agency as a verified partner with KonkanArabia Hospitality Group.',
  alternates: { canonical: '/partner/register' },
};

export default function PartnerRegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
