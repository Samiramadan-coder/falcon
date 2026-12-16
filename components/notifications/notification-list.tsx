import NotificationItem from "./notification-item";
import type { AppNotification } from "@/types/notifications";

export default function NotificationList({
  notifications,
}: {
  notifications: AppNotification[];
}) {
  return (
    <ul className="flex flex-col gap-3">
      {notifications.map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </ul>
  );
}
