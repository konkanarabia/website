import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Portal Registration',
  description: 'Create your KonkanArabia Customer Portal account to track enquiries, bookings, documents, and invoices.',
  alternates: { canonical: '/portal/register' },
};

export default function CustomerRegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
