'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Bookmark, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface SavedItemRecord {
  _id: string;
  itemType: string;
  itemKey: string;
  title: string;
  subtitle?: string;
  image?: string;
  href: string;
}

export default function CustomerSavedClient({
  initialItems,
}: {
  initialItems: SavedItemRecord[];
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [items, setItems] = useState<SavedItemRecord[]>(initialItems);

  const handleRemove = async (id: string) => {
    const res = await fetch(`/api/portal/saved?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast({ title: tr('Removed from saved list') });
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
        <Bookmark className="h-10 w-10 text-slate-300 mx-auto" />
        <h2 className="text-xl font-serif font-bold text-slate-900"><TranslatedText text="No Saved Destinations or Packages Yet" /></h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          <TranslatedText text={'Browse our domestic & international packages or hospitality stays and click "Save to My Account" to shortlist itineraries here.'} />
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/destinations">
            <Button className="bg-[#004e7c] text-white rounded-xl"><TranslatedText text="Explore Holiday Packages" /></Button>
          </Link>
          <Link href="/hospitality">
            <Button variant="outline" className="rounded-xl"><TranslatedText text="Explore Resorts" /></Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <div key={item._id} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between">
          <div>
            {item.image && (
              <div className="relative h-44 w-full bg-slate-100">
                <Image src={item.image} alt={item.title} fill className="object-cover" />
              </div>
            )}
            <div className="p-5 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                {item.itemType}
              </span>
              <h3 className="font-serif font-bold text-lg text-slate-900">{item.title}</h3>
              {item.subtitle && <p className="text-xs text-slate-500">{item.subtitle}</p>}
            </div>
          </div>
          <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <Link href={item.href}>
              <Button size="sm" variant="outline" className="rounded-xl">
                <ExternalLink className="h-3.5 w-3.5 mr-1" /> <TranslatedText text="View" />
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleRemove(item._id)}
              className="text-red-600 hover:bg-red-50 rounded-xl"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
