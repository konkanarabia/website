import type { Metadata } from 'next';
import ContactPageClient from '@/components/site/ContactPageClient';
import { getSiteContentSection } from '@/lib/site-content';
import type { CompanySocialsData, OfficeLocationData } from '@/lib/site-content-defaults';

export const metadata: Metadata = {
  title: 'Contact Us & Global Offices',
  description:
    'Connect with KonkanArabia Hospitality & Holiday Group across Vashi Navi Mumbai HQ, PedneCar Mapusa Goa, and Al Barsha Dubai UAE offices.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const [offices, socials] = await Promise.all([
    getSiteContentSection<OfficeLocationData[]>('offices'),
    getSiteContentSection<CompanySocialsData>('socials'),
  ]);

  return <ContactPageClient offices={offices} socials={socials} />;
}
