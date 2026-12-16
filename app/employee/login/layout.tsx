import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Employee Portal Login',
  robots: { index: false, follow: false },
};

export default function EmployeeLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
