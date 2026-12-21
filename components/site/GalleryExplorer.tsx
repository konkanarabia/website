'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { MapPin, ZoomIn } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { VERIFIED_GALLERY_PHOTOS, type GalleryPhoto } from '@/lib/corporate-data';
import { TranslatedText } from '@/components/TranslatedText';

export default function GalleryExplorer({
  extraPhotos = [],
}: {
  extraPhotos?: GalleryPhoto[];
}) {
  const allPhotos = useMemo(() => {
    const dbSrcs = new Set(extraPhotos.map((p) => p.src));
    return [...extraPhotos, ...VERIFIED_GALLERY_PHOTOS.filter((p) => !dbSrcs.has(p.src))];
  }, [extraPhotos]);

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {allPhotos.map((photo) => (
          <Dialog key={photo.id}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="group text-left bg-white rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-lift overflow-hidden transition-all duration-300 flex flex-col"
              >
                <div className="relative h-60 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  <div className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 text-[#004e7c] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                    <ZoomIn className="h-4 w-4" />
                  </div>
                  <span className="absolute bottom-3 left-3 inline-block rounded-full bg-amber-500 text-slate-950 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                    <TranslatedText text={photo.category} />
                  </span>
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-slate-900 group-hover:text-[#0066a1] transition-colors">
                      <TranslatedText text={photo.title} />
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                      <TranslatedText text={photo.caption} />
                    </p>
                  </div>
                  <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span><TranslatedText text={photo.location} /></span>
                  </div>
                </div>
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-2 sm:p-4 bg-white rounded-3xl overflow-hidden">
              <div className="relative h-[320px] sm:h-[480px] w-full rounded-2xl overflow-hidden bg-slate-950">
                <Image
                  src={photo.src}
                  alt={photo.title}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="p-4 space-y-1">
                <DialogTitle className="text-xl font-serif font-bold text-slate-900">
                  <TranslatedText text={photo.title} />
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-600">
                  <TranslatedText text={photo.location} /> — <TranslatedText text={photo.caption} />
                </DialogDescription>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}
