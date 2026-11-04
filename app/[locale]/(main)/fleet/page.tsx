import type { Metadata } from "next";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp, rise } from "@/lib/motion";
import { aircraft } from "@/constants/fleet";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import AircraftCard from "@/components/fleet/aircraft-card";
import FleetBrowser from "@/components/fleet/fleet-browser";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Header.fleet"),
    description: t("Pages.Fleet.description"),
  };
}

export default async function FleetPage() {
  const t = await getTranslations();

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
          aircraft={aircraft.map((item, index) => ({
            id: item.id,
            type: item.type,
            searchText: [
              t(`Pages.Fleet.aircraft.${item.key}.name`),
              t(`Pages.Fleet.aircraft.${item.key}.type`),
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
