import { cn } from "@/lib/utils";

interface BrandNameProps {
  className?: string;
  variant?: "light" | "dark";
}

/**
 * Renders "KonkanArabia" with "Konkan" in Konkan laterite orange-red soil colour
 * and "Arabia" in rich metallic gold colour, matching the brand logo.
 */
export function BrandName({ className, variant = "light" }: BrandNameProps) {
  const konkanGradient =
    variant === "dark"
      ? "bg-gradient-to-b from-[#FF8456] via-[#FF5722] to-[#E03A0F]"
      : "bg-gradient-to-b from-[#F25C2A] via-[#D9411A] to-[#A6290C] drop-shadow-[0_1px_0_rgba(166,41,12,0.12)]";

  const arabiaGradient =
    variant === "dark"
      ? "bg-gradient-to-b from-[#FFE68A] via-[#F7C23B] to-[#D99B16]"
      : "bg-gradient-to-b from-[#E5AD24] via-[#BF840E] to-[#8C5C02] drop-shadow-[0_1px_0_rgba(140,92,2,0.14)]";

  return (
    <span className={cn("inline-flex items-baseline whitespace-nowrap", className)}>
      <span className={cn("bg-clip-text text-transparent", konkanGradient)}>
        Konkan
      </span>
      <span className={cn("bg-clip-text text-transparent", arabiaGradient)}>
        Arabia
      </span>
    </span>
  );
}
