'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface SaveItemButtonProps {
  itemType: 'destination' | 'package' | 'hospitality';
  itemKey: string;
  title: string;
  subtitle?: string;
  image?: string;
  href: string;
}

export default function SaveItemButton({
  itemType,
  itemKey,
  title,
  subtitle,
  image,
  href,
}: SaveItemButtonProps) {
  const router = useRouter();
  const { toast } = useToast();
  const tr = useTranslate();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/portal/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemType, itemKey, title, subtitle, image, href }),
      });

      if (res.status === 401) {
        toast({
          title: tr('Sign in to save packages'),
          description: tr('Redirecting to Customer Portal login...'),
        });
        router.push('/portal/login');
        return;
      }

      if (!res.ok) {
        throw new Error(tr('Could not save item'));
      }

      setSaved(true);
      toast({ title: tr('Saved to your Customer Portal') });
    } catch {
      toast({
        title: tr('Unable to save right now'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <Link href="/portal/saved" className="block">
        <Button variant="outline" className="w-full border-emerald-300 bg-emerald-50 text-emerald-800 rounded-2xl py-6 font-bold">
          <Check className="h-4 w-4 mr-2" />
          <TranslatedText text="Saved in Customer Portal" />
        </Button>
      </Link>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={saving}
      onClick={handleSave}
      className="w-full border-[#0066a1]/30 text-[#004e7c] hover:bg-sky-50 py-6 rounded-2xl font-bold"
    >
      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Bookmark className="h-4 w-4 mr-2" />}
      <TranslatedText text="Save to My Account" />
    </Button>
  );
}
