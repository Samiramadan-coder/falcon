import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { scenicFlightHref, type ScenicFlight } from "@/constants/flights";

// The whole card is one link to the flight's booking page.
export default async function FlightCard({ flight }: { flight: ScenicFlight }) {
  const t = await getTranslations();
  const name = t(`ScenicFlights.${flight.key}.name`);

  return (
    <Link
      href={scenicFlightHref(flight.id)}
      className="group relative block h-85 overflow-hidden rounded-[26px] border border-border bg-card transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-foreground/30 motion-reduce:hover:translate-y-0"
    >
      <Image
        src={flight.image}
        alt=""
        fill
        sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
        placeholder="blur"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-30% to-background/95"
      />

      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2 text-[14px] font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/75 px-3.5 py-1.5 backdrop-blur-sm">
          <Clock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          {t("Pages.TrialFlights.duration", { minutes: flight.durationMin })}
        </span>
        <span className="rounded-full border border-border bg-background/75 px-3.5 py-1.5 backdrop-blur-sm">
          {t("Pages.TrialFlights.availableDaily")}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5">
        <h3 className="font-big-shoulders text-[26px] font-extrabold leading-tight">
          {name}
        </h3>
        <p className="line-clamp-2 text-[15px] leading-relaxed text-foreground-2">
          {t(`ScenicFlights.${flight.key}.description`)}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <p className="flex items-baseline gap-1.5">
            <span className="text-[14px] text-foreground-2/80">
              {t("Pages.TrialFlights.from")}
            </span>
            <span className="font-big-shoulders text-[24px] font-extrabold">
              {t("Pages.TrialFlights.price", {
                amount: formatAmount(flight.pricePerSeatAed),
              })}
            </span>
          </p>
          <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-[filter] group-hover:brightness-110">
            {t("Pages.TrialFlights.book")}
            <ArrowRight
              className="size-4 rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
