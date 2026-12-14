"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n-provider";
import { CURRENCY_SYMBOLS } from "@/lib/currency";

interface LocaleSwitcherProps {
  className?: string;
  label?: string;
}

// List of supported locales with their display names
const SUPPORTED_LOCALES = [
  { code: "en-GB", name: "English (UK)" },
  { code: "es-ES", name: "Spanish (Español)" },
  { code: "fr-FR", name: "French (Français)" },
  { code: "de-DE", name: "German (Deutsch)" },
  { code: "pt-PT", name: "Portuguese (Português)" },
  { code: "ar-AE", name: "Arabic (UAE)" },
  { code: "hi-IN", name: "Hindi (हिन्दी)" },
  { code: "ru-RU", name: "Russian (Русский)" },
  { code: "he-IL", name: "Hebrew (עברית)" },
];

// List of supported currencies
const SUPPORTED_CURRENCIES = [
  { code: "GBP", name: "British Pound (£)" },
  { code: "EUR", name: "Euro (€)" },
  { code: "AED", name: "UAE Dirham (د.إ)" },
  { code: "INR", name: "Indian Rupee (₹)" },
];

export function LocaleSwitcher({ className, label }: LocaleSwitcherProps) {
  const { locale, currency, setLocale, setCurrency } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={label ? "sm" : "icon"}
          className={className}
          aria-label="Change language and currency"
        >
          <Globe className="h-4 w-4 shrink-0" />
          {label ? <span>{label}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        {SUPPORTED_LOCALES.map((supportedLocale) => (
          <DropdownMenuItem
            key={supportedLocale.code}
            onClick={() => setLocale(supportedLocale.code)}
            className={locale === supportedLocale.code ? "font-bold" : ""}
          >
            {supportedLocale.name}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuLabel>Currency</DropdownMenuLabel>
        {SUPPORTED_CURRENCIES.map((supportedCurrency) => (
          <DropdownMenuItem
            key={supportedCurrency.code}
            onClick={() => setCurrency(supportedCurrency.code)}
            className={currency === supportedCurrency.code ? "font-bold" : ""}
          >
            {supportedCurrency.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
