import { formatAmount } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import type { AircraftDetail } from "@/types/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import {
  Fuel,
  Gauge,
  IdCard,
  Mountain,
  Plane,
  User,
  Users,
} from "lucide-react";
import DetailStats, {
  type DetailStat,
} from "@/components/reusable/detail/detail-stats";

// The grid of tiles: type, seats, speed, altitude, fuel and licence.
export default async function AircraftSpecs({
  aircraft,
}: {
  aircraft: AircraftDetail;
}) {
  const [t, locale, { isFeatureOn }] = await Promise.all([
    getTranslations("Pages.Fleet"),
    getLocale() as Promise<Locale>,
    getFeatures(),
  ]);

  const specs: DetailStat[] = [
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
    ...(aircraft.self_fly_allowed && isFeatureOn("selfFly")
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

  return <DetailStats stats={specs} />;
}
