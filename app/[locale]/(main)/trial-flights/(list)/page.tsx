import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { fadeUp, rise } from "@/lib/motion";
import { getTrialRoutes } from "@/lib/trial-routes";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { loadTrialRoutesSearchParams } from "@/lib/trial-routes-search-params";
import FlightCard from "@/components/trial-flights/flight-card";
import FlightsBrowser from "@/components/trial-flights/flights-browser";
import TrialFlightsHeading from "@/components/trial-flights/trial-flights-heading";
import TrialFlightsContainer from "@/components/trial-flights/trial-flights-container";
import TrialFlightsFaq from "@/components/trial-flights/trial-flights-faq";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("trial-flights", {
    title: t("Header.trialFlights"),
    description: t("Pages.TrialFlights.description"),
  });
}

export default async function TrialFlightsPage({
  searchParams,
}: PageProps<"/[locale]/trial-flights">) {
  const { category } = await loadTrialRoutesSearchParams(searchParams);
  const routes = await getTrialRoutes(category);

  return (
    <TrialFlightsContainer>
      <TrialFlightsHeading />

      <motion.div {...rise(0.1)}>
        <FlightsBrowser
          flights={routes.map((route, index) => ({
            id: route.id,
            card: (
              <motion.div {...fadeUp(index * 0.08)}>
                {/* The grid is at most three across. */}
                <FlightCard route={route} eager={index < 3} />
              </motion.div>
            ),
          }))}
        />
      </motion.div>

      <div className="mt-8 md:mt-12 empty:hidden">
        <TrialFlightsFaq />
      </div>
    </TrialFlightsContainer>
  );
}
