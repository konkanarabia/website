'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export default function InvoicePrintButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="bg-[#004e7c] text-white font-bold rounded-xl print:hidden"
    >
      <Printer className="h-4 w-4 mr-2" />
      <TranslatedText text="Print / Download PDF Invoice" />
    </Button>
  );
}
