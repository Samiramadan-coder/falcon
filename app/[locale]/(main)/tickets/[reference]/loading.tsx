import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import { RegistrationSkeleton } from "@/components/tickets/tickets-skeleton";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <RegistrationSkeleton />
    </Container>
  );
}
