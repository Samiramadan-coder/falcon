import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { Link } from "@/i18n/navigation";
import { scenicFlights } from "@/constants/flights";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import FlightCard from "@/components/trial-flights/flight-card";
import TrialPerks from "@/components/trial-flights/trial-perks";
import FlightsBrowser from "@/components/trial-flights/flights-browser";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Header.trialFlights"),
    description: t("Pages.TrialFlights.description"),
  };
}

export default async function TrialFlightsPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-340 mt-21.25 flex flex-col gap-8 py-10 md:py-15">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-2 text-[15px] font-medium text-foreground-2 hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        {t("Pages.TrialFlights.backHome")}
      </Link>

      <PageHeading
        title={t("Pages.TrialFlights.title")}
        description={t("Pages.TrialFlights.description")}
        subtitle={t("Pages.TrialFlights.subtitle")}
        descriptionClassName="max-w-[680px]"
        titleClassName="max-w-[680px]"
        animated
      />

      <TrialPerks />

      <FlightsBrowser
        flights={scenicFlights.map((flight, index) => ({
          id: flight.id,
          type: flight.type,
          card: (
            <motion.div {...fadeUp(index * 0.08)}>
              <FlightCard flight={flight} />
            </motion.div>
          ),
        }))}
      />
    </Container>
  );
}
