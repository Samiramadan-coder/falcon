import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { fadeUp } from "@/lib/motion";
import { getEvents } from "@/lib/events";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { getEventStatus } from "@/lib/event-status";
import { loadEventsSearchParams } from "@/lib/events-search-params";
import EventCard from "@/components/events/event-card";
import EventsEmpty from "@/components/events/events-empty";
import EventsBrowser from "@/components/events/events-browser";
import EventsContainer from "@/components/events/events-container";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("events", {
    title: t("Header.events"),
    description: t("Pages.Events.description"),
  });
}

export default async function EventsPage({
  searchParams,
}: PageProps<"/[locale]/events">) {
  const { when, type } = await loadEventsSearchParams(searchParams);
  // The API has no "all"; leaving `when` out returns every event.
  const events = await getEvents({
    when: when === "all" ? null : when,
    type,
  });

  return (
    <EventsContainer>
      <EventsBrowser
        events={events.map((event, index) => ({
          id: event.id,
          card: (
            <motion.div {...fadeUp(index * 0.1)}>
              <EventCard
                event={event}
                status={getEventStatus(event)}
                eager={index === 0}
              />
            </motion.div>
          ),
        }))}
        empty={<EventsEmpty />}
      />
    </EventsContainer>
  );
}
