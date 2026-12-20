import type { Metadata } from "next";
import { getFleet } from "@/lib/fleet";
import { fadeUp, rise } from "@/lib/motion";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { dashboardMetadata } from "@/lib/seo";
import AircraftCard from "@/components/fleet/aircraft-card";
import FleetBrowser from "@/components/fleet/fleet-browser";
import FleetHeading from "@/components/fleet/fleet-heading";
import { getLocale, getTranslations } from "next-intl/server";
import FleetContainer from "@/components/fleet/fleet-container";
import { loadFleetSearchParams } from "@/lib/fleet-search-params";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("fleet", {
    title: t("Header.fleet"),
    description: t("Pages.Fleet.description"),
  });
}

export default async function FleetPage({
  searchParams,
}: PageProps<"/[locale]/fleet">) {
  const t = await getTranslations("Pages.Fleet");
  const locale = (await getLocale()) as Locale;
  const { category } = await loadFleetSearchParams(searchParams);
  const fleet = await getFleet(category);

  return (
    <FleetContainer>
      <FleetHeading />

      <motion.div {...rise(0.1)}>
        <FleetBrowser
          aircraft={fleet.map((item, index) => ({
            id: item.id,
            searchText: [item.name[locale], t(`filters.${item.category}`)].join(
              " ",
            ),
            card: (
              <motion.div {...fadeUp(index * 0.08)} className="h-full">
                <AircraftCard aircraft={item} eager={index < 3} />
              </motion.div>
            ),
          }))}
        />
      </motion.div>
    </FleetContainer>
  );
}
