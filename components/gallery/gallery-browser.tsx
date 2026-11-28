"use client";

import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { useQueryStates } from "nuqs";
import { getDirection } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  galleryCategories,
  gallerySearchParams,
} from "@/lib/gallery-search-params";

// The albums are rendered on the server, already filtered by the API to the
// category in the URL. Picking a tab updates ?category= and the page
// reloads on the server.
export default function GalleryBrowser({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.Gallery.categories");
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [{ category }, setFilters] = useQueryStates(gallerySearchParams, {
    shallow: false,
    startTransition,
  });
  const value = category ?? "all";

  return (
    <Tabs
      value={value}
      onValueChange={(next) =>
        setFilters({
          // "All" stays out of the URL.
          category: galleryCategories.find((item) => item === next) ?? null,
        })
      }
      dir={getDirection(locale)}
      className="gap-6"
    >
      <TabsList
        aria-label={t("label")}
        className="max-w-full flex-wrap justify-start gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
      >
        {(["all", ...galleryCategories] as const).map((item) => (
          <TabsTrigger
            key={item}
            value={item}
            className="flex-none cursor-pointer rounded-2xl px-4.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
          >
            {t(item)}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent
        value={value}
        aria-busy={isPending}
        className={cn(
          "text-base transition-opacity",
          isPending && "pointer-events-none opacity-50",
        )}
      >
        {children}
      </TabsContent>
    </Tabs>
  );
}
