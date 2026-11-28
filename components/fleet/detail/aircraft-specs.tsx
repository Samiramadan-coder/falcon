import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import type { AircraftDetail } from "@/types/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Fuel,
  Gauge,
  IdCard,
  Mountain,
  Plane,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

type Spec = { icon: LucideIcon; label: string; value: string };

// The grid of tiles: type, seats, speed, altitude, fuel and licence.
export default async function AircraftSpecs({
  aircraft,
}: {
  aircraft: AircraftDetail;
}) {
  const t = await getTranslations("Pages.Fleet");
  const locale = (await getLocale()) as Locale;

  const specs: Spec[] = [
    {
      icon: Plane,
      label: t("detail.type"),
      value: t(`filters.${aircraft.category}`),
    },
    // Each seat count only applies when that way of flying is offered.
    ...(aircraft.pilot_allowed
      ? [
          {
            icon: Users,
            label: t("detail.seatsWithPilot"),
            value: String(aircraft.seats_with_pilot),
          },
        ]
      : []),
    ...(aircraft.self_fly_allowed
      ? [
          {
            icon: User,
            label: t("detail.seatsSelfFly"),
            value: String(aircraft.seats_self_fly),
          },
        ]
      : []),
    {
      icon: Gauge,
      label: t("detail.cruiseSpeed"),
      value: t("speed", { speed: aircraft.cruise_speed_kmh }),
    },
    {
      icon: Mountain,
      label: t("detail.maxAltitude"),
      value: t("detail.altitude", {
        altitude: formatAmount(aircraft.max_altitude_ft),
      }),
    },
    { icon: Fuel, label: t("detail.fuel"), value: aircraft.fuel[locale] },
    {
      icon: IdCard,
      label: t("detail.licence"),
      value: aircraft.licence[locale],
    },
  ];

  return (
    <motion.dl
      {...fadeUp()}
      className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3"
    >
      {specs.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex flex-col rounded-[20px] border border-border bg-card p-4"
        >
          <Icon
            className="mb-3 size-5 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {/* The label comes first for screen readers, last on screen. */}
          <dt className="order-last mt-1 text-[14px] text-foreground-2">
            {label}
          </dt>
          <dd className="text-[16px] font-semibold">{value}</dd>
        </div>
      ))}
    </motion.dl>
  );
}
