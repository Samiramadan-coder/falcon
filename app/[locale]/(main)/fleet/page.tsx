import type { Metadata } from "next";
import { api } from "@/lib/api/client";
import { fadeUp, rise } from "@/lib/motion";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import type { AircraftListResponse } from "@/types/fleet";
import { loadFleetSearchParams } from "@/lib/fleet-search-params";
import AircraftCard from "@/components/fleet/aircraft-card";
import FleetBrowser from "@/components/fleet/fleet-browser";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Header.fleet"),
    description: t("Pages.Fleet.description"),
  };
}

export default async function FleetPage({
  searchParams,
}: PageProps<"/[locale]/fleet">) {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const { category } = await loadFleetSearchParams(searchParams);

  // No category (null) is left out of the query, so the API returns all.
  const {
    data: { aircraft: fleet },
  } = await api.get<AircraftListResponse>("/v1/aircraft", {
    query: { category },
  });

  console.log(fleet);

  return (
    <Container className="max-w-340 mt-21.25 flex flex-col gap-10 py-10 md:py-15">
      <PageHeading
        title={t("Pages.Fleet.title")}
        description={t("Pages.Fleet.description")}
        subtitle={t("Pages.Fleet.subtitle")}
        descriptionClassName="max-w-[680px]"
        animated
      />

      <motion.div {...rise(0.38)}>
        <FleetBrowser
          aircraft={fleet.map((item, index) => ({
            id: item.id,
            searchText: [
              item.name[locale],
              t(`Pages.Fleet.filters.${item.category}`),
            ].join(" "),
            card: (
              <motion.div {...fadeUp(index * 0.08)} className="h-full">
                <AircraftCard aircraft={item} />
              </motion.div>
            ),
          }))}
        />
      </motion.div>
    </Container>
  );
}
