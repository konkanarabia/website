'use client';

import { useState } from 'react';
import Image from 'next/image';

interface PartnerLogoImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Renders partner and payment logos using Next Image with explicit dimensions
 * and a clean stateful fallback avatar when an external asset fails to load.
 */
export function PartnerLogoImage({
  src,
  alt,
  width,
  height,
  className,
}: PartnerLogoImageProps) {
  const [useFallback, setUseFallback] = useState(false);
  const resolvedSrc = useFallback
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(alt)}&background=f3f4f6&color=4b5563&size=128&bold=true`
    : src;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      className={className ?? 'w-full h-full object-contain'}
      loading="lazy"
      onError={() => {
        if (!useFallback) setUseFallback(true);
      }}
    />
  );
}
