import { formatAmount } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import BackToFleet from "./back-to-fleet";
import { getTranslations } from "next-intl/server";
import PillLink from "@/components/reusable/pill-link";
import { aircraftBookingHref } from "@/constants/fleet";

// The sticky price card beside the content from 900px up.
export default async function AircraftBookingCard({
  slug,
  hourlyPrice,
}: {
  slug: string;
  hourlyPrice: Money;
}) {
  const t = await getTranslations("Pages.Fleet");

  return (
    <aside className="hidden rounded-[26px] border border-border bg-card p-6 min-[900px]:sticky min-[900px]:top-26.25 min-[900px]:block">
      <p className="mb-1 flex items-baseline gap-2">
        <span className="font-big-shoulders text-[34px] font-extrabold">
          {/* The API sends fils. */}
          {formatAmount(hourlyPrice.amount / 100)}
        </span>
        <span className="text-[14px] text-foreground-2">{t("perHour")}</span>
      </p>
      <p className="mb-5 mt-3 text-[15px] leading-relaxed text-foreground-2">
        {t("detail.nextStep")}
      </p>
      <PillLink
        href={aircraftBookingHref(slug)}
        className="h-13 w-full text-[17px]"
      >
        {t("detail.startBooking")}
      </PillLink>
      <BackToFleet className="mt-4" />
    </aside>
  );
}
