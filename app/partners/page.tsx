import type { Metadata } from 'next';
import Partners from "../components/partners";

export const metadata: Metadata = {
  title: "Global Travel & Hospitality Partners",
  description: "Explore our network of global partners including luxury hotels, airlines, and booking platforms.",
  alternates: { canonical: '/partners' },
};

export default function PartnersPage() {
  return (
    <main className="pt-20">
      <Partners />
    </main>
  );
}
