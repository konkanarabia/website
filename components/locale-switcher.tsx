"use client";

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
import { SUPPORTED_LOCALES, SUPPORTED_CURRENCIES, getLocaleMeta } from "@/lib/i18n-config";

interface LocaleSwitcherProps {
  className?: string;
  label?: string;
}

export function LocaleSwitcher({ className, label }: LocaleSwitcherProps) {
  const { locale, currency, setLocale, setCurrency } = useI18n();
  const activeLocale = getLocaleMeta(locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={label ? "sm" : "icon"}
          className={className}
          aria-label={`Change language and currency (${activeLocale.shortLabel} / ${currency})`}
          title={`${activeLocale.name} · ${currency}`}
        >
          <Globe className="h-4 w-4 shrink-0" />
          {label ? <span>{label}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[13rem]">
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        {SUPPORTED_LOCALES.map((supportedLocale) => (
          <DropdownMenuItem
            key={supportedLocale.code}
            onClick={() => setLocale(supportedLocale.code)}
            className={`flex items-center justify-between gap-2 ${
              locale === supportedLocale.code ? "font-bold text-[#004e7c]" : ""
            }`}
          >
            <span>{supportedLocale.name}</span>
            <span className="text-[10px] font-mono uppercase text-slate-500">
              {supportedLocale.dir === "rtl" ? `${supportedLocale.shortLabel} · RTL` : supportedLocale.shortLabel}
            </span>
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuLabel>Currency</DropdownMenuLabel>
        {SUPPORTED_CURRENCIES.map((supportedCurrency) => (
          <DropdownMenuItem
            key={supportedCurrency.code}
            onClick={() => setCurrency(supportedCurrency.code)}
            className={currency === supportedCurrency.code ? "font-bold text-[#004e7c]" : ""}
          >
            {supportedCurrency.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
