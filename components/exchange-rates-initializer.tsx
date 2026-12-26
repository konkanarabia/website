"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { prefetchExchangeRates } from "@/lib/currency-conversion";

/**
 * Component that prefetches exchange rates on app initialization
 */
export default function ExchangeRatesInitializer() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin/marketing")) return;

    // Prefetch exchange rates
    const initExchangeRates = async () => {
      try {
        await prefetchExchangeRates();
      } catch (error) {
        console.warn("Failed to prefetch exchange rates:", error);
      }
    };

    initExchangeRates();
  }, [pathname]);

  // This component doesn't render anything
  return null;
}
