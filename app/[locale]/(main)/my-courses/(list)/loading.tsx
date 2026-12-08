import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import { TicketsSkeleton } from "@/components/tickets/tickets-skeleton";
import MyCoursesHeading from "@/components/my-courses/my-courses-heading";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <MyCoursesHeading />
      <TicketsSkeleton />
    </Container>
  );
}
