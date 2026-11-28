import EventsSkeleton from "@/components/events/events-skeleton";
import EventsContainer from "@/components/events/events-container";

export default function Loading() {
  return (
    <EventsContainer>
      <EventsSkeleton />
    </EventsContainer>
  );
}
