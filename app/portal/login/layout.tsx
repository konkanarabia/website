import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Portal Login',
  description: 'Sign in to manage bookings, invoices, saved trips, and travel support tickets with KonkanArabia.',
};

export default function CustomerLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
