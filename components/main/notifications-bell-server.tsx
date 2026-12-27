import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { getMyNotifications } from "@/lib/notifications";
import PushProvider from "@/components/notifications/push-provider";
import NotificationsBell from "./notifications-bell";

// The newest few for the popover; the rest are on /notifications. Cached per
// request: the header renders the bell for both the desktop bar and the
// mobile menu.
const PREVIEW_COUNT = 8;
const loadPreview = cache(() =>
  getMyNotifications(undefined, 1, PREVIEW_COUNT),
);

// Signed-in members only (HeaderAccount). A failing notifications call must
// not take the header down, so the bell just shows empty.
export default async function NotificationsBellServer({
  asLink,
}: {
  asLink?: boolean;
}) {
  let page: Awaited<ReturnType<typeof loadPreview>> | null = null;
  try {
    page = await loadPreview();
  } catch (error) {
    unstable_rethrow(error);
    console.error("[notifications] Could not load the bell", error);
  }

  return (
    <>
      {/* The mobile menu repeats the bell: register the browser only once. */}
      {!asLink && <PushProvider latest={page?.data ?? null} />}
      <NotificationsBell
        notifications={page?.data ?? []}
        unreadCount={page?.meta.unread_count ?? 0}
        asLink={asLink}
      />
    </>
  );
}
