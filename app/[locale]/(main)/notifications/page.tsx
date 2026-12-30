import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import {
  loadNotificationsSearchParams,
  notificationsSearch,
  tabCategory,
} from "@/lib/notifications-search-params";
import { getMyNotifications } from "@/lib/notifications";
import PushOptIn from "@/components/notifications/push-opt-in";
import NotificationList from "@/components/notifications/notification-list";
import NotificationsTabs from "@/components/notifications/notifications-tabs";
import MarkAllReadButton from "@/components/notifications/mark-all-read-button";
import NotificationsHeading from "@/components/notifications/notifications-heading";
import PageNav from "@/components/reusable/page-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Notifications");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function NotificationsPage({
  searchParams,
}: PageProps<"/[locale]/notifications">) {
  const { tab, page } = await loadNotificationsSearchParams(searchParams);

  const t = await getTranslations("Pages.Notifications");
  const { data, meta } = await getMyNotifications(tabCategory(tab), page);

  return (
    <Container className={accountPageClassName}>
      <NotificationsHeading
        action={<MarkAllReadButton disabled={meta.unread_count === 0} />}
      />

      <PushOptIn className="mt-8" />

      <div className="mt-8">
        <NotificationsTabs>
          {data.length ? (
            <NotificationList notifications={data} />
          ) : (
            <AccountEmpty>{t(`empty.${tab}`)}</AccountEmpty>
          )}

          <PageNav
            label={t("pagination")}
            href={(page) =>
              `/notifications${notificationsSearch({ tab, page })}`
            }
            page={meta.current_page}
            lastPage={meta.last_page}
          />
        </NotificationsTabs>
      </div>
    </Container>
  );
}
