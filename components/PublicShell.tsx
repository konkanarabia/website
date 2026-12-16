'use client';

import { usePathname } from 'next/navigation';
import Header from '@/app/components/header';
import Footer from '@/app/components/footer';
import TravelChat from '@/components/TravelChat';

const WORKSPACE_PREFIXES = ['/admin', '/portal', '/employee', '/partner'];

export function isWorkspacePathname(pathname: string | null): boolean {
  if (!pathname) return false;
  return WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export default function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWorkspace = isWorkspacePathname(pathname);

  if (isWorkspace) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
      <TravelChat />
    </>
  );
}
