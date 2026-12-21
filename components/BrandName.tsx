import { cn } from "@/lib/utils";

interface BrandNameProps {
  className?: string;
  variant?: "light" | "dark";
}

/**
 * Renders "KonkanArabia" matching the exact painted letter colours in
 * public/logo/KonkanArabia-New-Logo.webp:
 * - "Konkan": earthy terracotta copper (#B85830 -> #A84820 -> #873416)
 * - "Arabia": brushed antique metallic gold (#D6B362 -> #B28A3E -> #856122)
 */
export function BrandName({ className, variant = "light" }: BrandNameProps) {
  const konkanGradient =
    variant === "dark"
      ? "bg-gradient-to-b from-[#D97A50] via-[#BC5A30] to-[#983F1C] drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
      : "bg-gradient-to-b from-[#C26137] via-[#A84820] to-[#873416] drop-shadow-[0_1px_0_rgba(135,52,22,0.14)]";

  const arabiaGradient =
    variant === "dark"
      ? "bg-gradient-to-b from-[#F0D886] via-[#C8A152] to-[#9B7530] drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
      : "bg-gradient-to-b from-[#D6B362] via-[#B28A3E] to-[#856122] drop-shadow-[0_1px_0_rgba(133,97,34,0.16)]";

  return (
    <span dir="ltr" className={cn("inline-flex items-baseline whitespace-nowrap", className)}>
      <span className={cn("bg-clip-text text-transparent", konkanGradient)}>
        Konkan
      </span>
      <span className={cn("bg-clip-text text-transparent", arabiaGradient)}>
        Arabia
      </span>
    </span>
  );
}
