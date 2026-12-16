import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import NotificationsHeading from "@/components/notifications/notifications-heading";
import NotificationsSkeleton from "@/components/notifications/notifications-skeleton";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <NotificationsHeading />
      <NotificationsSkeleton />
    </Container>
  );
}
