import type { Metadata } from 'next';
import Hero from './components/hero';
import ServiceMarquee from './components/service-marquee';
import FeaturedDestinations from './components/featured-destinations';
import VehicleRentalSection from './components/vehicle-rental-section';
import SpecializedServices from './components/specialized-services';
import UpcomingProject from './components/upcoming-project';
import LocalSeoSection from './components/local-seo-section';
import Partners from './components/partners';
import FinanceSection from '@/components/home/FinanceSection';
import CertificateShowcase from './components/certificate-showcase';
import Testimonials from './components/testimonials';
import { getHomeFAQSchema, getLocalBusinessSchema } from '@/lib/structured-data';
import { jsonLd } from '@/lib/json-ld';
import { getSiteContentSection } from '@/lib/site-content';
import type {
  FinanceGovernanceData,
  HeroSlideData,
  PartnerGroupsData,
} from '@/lib/site-content-defaults';

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: 'KonkanArabia Hospitality & Holidays | Coastal Luxury',
  },
  description: 'Premier hospitality and travel management in India and UAE. Curated Dubai luxury holidays, PedneCar Goa tourist taxi rentals, visa processing, resort bookings, and coastal restaurant franchises.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'KonkanArabia Hospitality & Holiday Group | Luxury Tours & Travel',
    description: 'Bespoke holiday packages, PedneCar Goa tourist taxi rentals, and international travel management.',
    url: 'https://konkanarabiahospitalitygroup.com',
    siteName: 'KonkanArabia Hospitality & Holiday Group',
    images: [
      {
        url: 'https://konkanarabiahospitalitygroup.com/logo/KonkanArabia-New-Logo.webp',
        width: 800,
        height: 800,
        alt: 'KonkanArabia Hospitality & Holiday Group',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
}

export default async function Home() {
  const [heroSlides, partners, financeGovernance] = await Promise.all([
    getSiteContentSection<HeroSlideData[]>('heroSlides'),
    getSiteContentSection<PartnerGroupsData>('partners'),
    getSiteContentSection<FinanceGovernanceData>('financeGovernance'),
  ]);

  return (
    <div className="min-h-screen">
      {/* Schema.org FAQ and LocalBusiness structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getHomeFAQSchema()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(getLocalBusinessSchema()),
        }}
      />
      <Hero slides={heroSlides} />
      <ServiceMarquee />
      <FeaturedDestinations />
      <VehicleRentalSection />
      <SpecializedServices />
      <UpcomingProject />
      <LocalSeoSection />
      <Partners data={partners} />
      <FinanceSection compact governance={financeGovernance} />
      <CertificateShowcase />
      <Testimonials />
    </div>
  )
}
