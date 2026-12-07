import { cn } from "@/lib/utils";

interface BrandNameProps {
  className?: string;
}

/**
 * Renders "KonkanArabia" with "Konkan" in Konkan laterite orange-red soil colour
 * and "Arabia" in rich metallic gold colour, matching the brand logo.
 */
export function BrandName({ className }: BrandNameProps) {
  return (
    <span className={cn("inline-flex items-baseline whitespace-nowrap", className)}>
      <span className="bg-gradient-to-b from-[#F25C2A] via-[#D9411A] to-[#A6290C] bg-clip-text text-transparent drop-shadow-[0_1px_0_rgba(166,41,12,0.12)]">
        Konkan
      </span>
      <span className="bg-gradient-to-b from-[#E5AD24] via-[#BF840E] to-[#8C5C02] bg-clip-text text-transparent drop-shadow-[0_1px_0_rgba(140,92,2,0.14)]">
        Arabia
      </span>
    </span>
  );
}
