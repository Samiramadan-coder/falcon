import { cn } from "@/lib/utils";
import { rise } from "@/lib/motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { Badge } from "@/components/ui/badge";
import type { AircraftDetail } from "@/types/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import { GalleryDots, GalleryHeroImage } from "./aircraft-gallery";

// The full-width photo with the back button, status, category and name.
export default async function AircraftHero({
  aircraft,
}: {
  aircraft: AircraftDetail;
}) {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const name = aircraft.name[locale];
  const available = aircraft.status === "available";

  return (
    <div className="relative h-105">
      <GalleryHeroImage alt={name} />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent to-background"
      />

      <Link
        href="/fleet"
        aria-label={t("Pages.Fleet.detail.backToFleet")}
        className="absolute inset-s-5 top-5 flex size-11 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur-sm transition-colors hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ArrowLeft
          className="size-5 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </Link>

      <motion.div
        {...rise(0.1)}
        className="absolute inset-x-5 bottom-7 mx-auto max-w-340 sm:inset-x-8"
      >
        <GalleryDots />
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <Badge
            variant="outline"
            className={cn(
              "h-auto gap-1.5 px-3 py-1.5 text-[13px] font-semibold",
              available
                ? "border-success/40 bg-success/15 text-success"
                : "border-border bg-background/70 text-foreground-2",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                available ? "bg-success" : "bg-foreground-2",
              )}
            />
            {available
              ? t("Pages.Fleet.detail.available")
              : t("Pages.Fleet.detail.unavailable")}
          </Badge>
          <Badge
            variant="outline"
            className="h-auto border-primary/40 bg-primary/15 px-3.5 py-1.5 text-[13px] font-semibold text-primary"
          >
            {t(`Pages.Fleet.filters.${aircraft.category}`)}
          </Badge>
        </div>
        <h1 className="font-big-shoulders text-balance text-[44px] font-extrabold leading-[0.98] text-hz-sand md:text-[64px] rtl:leading-[1.2]">
          {name}
        </h1>
      </motion.div>
    </div>
  );
}
