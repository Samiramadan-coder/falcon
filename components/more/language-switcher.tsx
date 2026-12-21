"use client";

import { toast } from "sonner";
import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import { updateLanguage } from "@/lib/api/profile";
import { usePathname, useRouter } from "@/i18n/navigation";

const LANGUAGES = [
  ["en", "English"],
  ["ar", "العربية"],
] as const satisfies readonly (readonly [Locale, string])[];

// Saves the language on the account, then switches the site to it
// (Arabic renders RTL through the root layout's `dir`).
export default function LanguageSwitcher({
  className,
}: {
  className?: string;
}) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const tCommon = useTranslations("Auth.Common");
  const [isPending, startTransition] = useTransition();

  const select = (code: Locale) => {
    if (code === locale || isPending) return;

    startTransition(async () => {
      try {
        const result = await updateLanguage(code);
        if (!result.ok) {
          toast.error(result.message);
          return;
        }
        router.replace(pathname, { locale: code });
      } catch {
        toast.error(tCommon("genericError"));
      }
    });
  };

  return (
    <span className={cn("flex gap-2", className)} aria-busy={isPending}>
      {LANGUAGES.map(([code, label]) => (
        <button
          key={code}
          type="button"
          lang={code}
          onClick={() => select(code)}
          disabled={isPending}
          aria-pressed={code === locale}
          className={cn(
            "cursor-pointer rounded-2xl border px-3.5 py-1.5 text-sm font-semibold transition-colors disabled:cursor-default disabled:opacity-60",
            code === locale
              ? "border-primary/50 bg-primary/12 text-primary"
              : "border-border text-muted-foreground hover:border-primary/50",
          )}
        >
          {label}
        </button>
      ))}
    </span>
  );
}
