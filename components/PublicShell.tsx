'use client';

import { usePathname } from 'next/navigation';
import Header from '@/app/components/header';
import Footer from '@/app/components/footer';
import TravelChat from '@/components/TravelChat';
import type { PublicSiteSettings } from '@/lib/site-settings';
import type { CompanySocialsData, OfficeLocationData } from '@/lib/site-content-defaults';

const WORKSPACE_PREFIXES = ['/admin', '/portal', '/employee', '/partner'];

export function isWorkspacePathname(pathname: string | null): boolean {
  if (!pathname) return false;
  return WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export default function PublicShell({
  children,
  siteSettings,
  socials,
  offices,
}: {
  children: React.ReactNode;
  siteSettings?: PublicSiteSettings;
  socials?: CompanySocialsData;
  offices?: OfficeLocationData[];
}) {
  const pathname = usePathname();
  const isWorkspace = isWorkspacePathname(pathname);

  if (isWorkspace) {
    return <>{children}</>;
  }

  return (
    <>
      <Header siteSettings={siteSettings} socials={socials} />
      <main id="main-content">{children}</main>
      <Footer siteSettings={siteSettings} socials={socials} offices={offices} />
      <TravelChat />
    </>
  );
}
