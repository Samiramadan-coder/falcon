import type { Metadata } from "next";
import { fadeUp } from "@/lib/motion";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import EventCard from "@/components/events/event-card";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import EventsEmpty from "@/components/events/events-empty";
import EventsBrowser from "@/components/events/events-browser";
import PastEventCard from "@/components/events/past-event-card";
import { pastEvents, upcomingEvents } from "@/constants/events";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Header.events"),
    description: t("Pages.Events.description"),
  };
}

export default async function EventsPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-275 mt-21.25 flex flex-col gap-7 py-10 md:py-15">
      <PageHeading
        title={t("Header.events")}
        description={t("Pages.Events.description")}
        subtitle={t("Pages.Events.subtitle")}
        animated
      />

      <EventsBrowser
        upcoming={upcomingEvents.map((event, index) => ({
          id: event.id,
          free: event.priceAed === 0,
          card: (
            <motion.div {...fadeUp(index * 0.1)}>
              <EventCard event={event} />
            </motion.div>
          ),
        }))}
        past={
          <ul className="grid gap-5 md:grid-cols-2">
            {pastEvents.map((event, index) => (
              <motion.li key={event.id} {...fadeUp(index * 0.1)}>
                <PastEventCard event={event} />
              </motion.li>
            ))}
          </ul>
        }
        empty={<EventsEmpty />}
      />
    </Container>
  );
}
