import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import TicketsHeading from "@/components/tickets/tickets-heading";
import { TicketsSkeleton } from "@/components/tickets/tickets-skeleton";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <TicketsHeading />
      <TicketsSkeleton />
    </Container>
  );
}
