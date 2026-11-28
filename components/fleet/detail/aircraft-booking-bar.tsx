import { ArrowRight } from "lucide-react";
import { formatAmount } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import { getTranslations } from "next-intl/server";
import PillLink from "@/components/reusable/pill-link";
import { aircraftBookingHref } from "@/constants/fleet";

// Stands in for the booking card below 900px, pinned to the bottom.
export default async function AircraftBookingBar({
  slug,
  hourlyPrice,
}: {
  slug: string;
  hourlyPrice: Money;
}) {
  const t = await getTranslations("Pages.Fleet.detail");

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card/95 px-5 py-3 backdrop-blur-md min-[900px]:hidden">
      <p className="flex items-baseline gap-1.5">
        <span className="font-big-shoulders text-[24px] font-extrabold">
          {/* The API sends fils. */}
          {formatAmount(hourlyPrice.amount / 100)}
        </span>
        <span className="text-[14px] text-foreground-2">
          {t("perHourShort")}
        </span>
      </p>
      <PillLink href={aircraftBookingHref(slug)} className="h-11 py-0">
        {t("bookNow")}
        <ArrowRight
          className="size-4 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </PillLink>
    </div>
  );
}
