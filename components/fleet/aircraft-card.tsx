import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { aircraftHref, type Aircraft } from "@/constants/fleet";

const tagClassName =
  "rounded-full border border-border bg-foreground/5 px-3 py-1 text-[13px] text-foreground-2";

export default async function AircraftCard({
  aircraft,
}: {
  aircraft: Aircraft;
}) {
  const t = await getTranslations();
  const prefix = `Pages.Fleet.aircraft.${aircraft.key}` as const;

  return (
    <Link
      href={aircraftHref(aircraft.id)}
      className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-border bg-card transition-colors hover:border-foreground/30"
    >
      <div className="relative h-55">
        <Image
          src={aircraft.image}
          alt=""
          fill
          sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
          placeholder="blur"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-card"
        />
        <span className="absolute start-4 top-4 rounded-full border border-primary/40 bg-background/70 px-3.5 py-1.5 text-[13px] font-semibold text-primary backdrop-blur-sm">
          {t(`${prefix}.type`)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <h2 className="font-big-shoulders text-[26px] font-extrabold leading-tight">
          {t(`${prefix}.name`)}
        </h2>
        <p className="flex-1 text-[15px] leading-relaxed text-foreground-2">
          {t(`${prefix}.tagline`)}
        </p>
        <ul className="flex flex-wrap gap-2">
          <li className={tagClassName}>
            {t("Pages.Fleet.seats", { count: aircraft.seats })}
          </li>
          <li dir="ltr" className={tagClassName}>
            {t("Pages.Fleet.speed", { speed: aircraft.speedKmh })}
          </li>
        </ul>

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="flex items-baseline gap-2">
            <span className="font-big-shoulders text-[26px] font-extrabold">
              {aircraft.priceAedPerHour}
            </span>
            <span className="text-[14px] text-foreground-2/80">
              {t("Pages.Fleet.perHour")}
            </span>
          </p>
          <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">
            {t("Pages.Fleet.viewBook")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
