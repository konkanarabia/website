import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us — India & Dubai Offices',
  description: 'Get in touch with KonkanArabia. Reach out to our India or Dubai offices for holiday bookings, vehicle rentals, and travel assistance.',
  keywords: 'contact KonkanArabia, travel agency contact, Dubai office, Mumbai office, travel enquiry',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
