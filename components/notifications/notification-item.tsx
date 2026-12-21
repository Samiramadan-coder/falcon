"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { markNotificationRead } from "@/lib/api/notifications";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import { notificationHref } from "@/lib/notification-links";
import type { AppNotification } from "@/types/notifications";

// "page" is a card on /notifications with the full date; "popover" is a row
// of the header bell with a relative time ("10d ago").
type Variant = "page" | "popover";

const variantClassNames: Record<Variant, string> = {
  page: "rounded-2xl border bg-card px-5 py-4",
  popover: "border-b border-border px-4 py-3.5 last:border-b-0",
};

// One message. Opening it marks it read and, when it has a page here, goes
// there. Messages the site has no page for are just marked read on click.
export default function NotificationItem({
  notification,
  variant = "page",
  onOpen,
}: {
  notification: AppNotification;
  variant?: Variant;
  // E.g. closes the popover.
  onOpen?: () => void;
}) {
  const t = useTranslations("Pages.Notifications");
  const locale = useLocale();
  const format = useFormatter();
  const router = useRouter();

  const lang = locale === "ar" ? "ar" : "en";
  const title = notification.title[lang] || notification.title.en;
  const body = notification.body[lang] || notification.body.en;
  const href = notificationHref(notification.link);
  const unread = !notification.read;
  const createdAt = new Date(notification.created_at);

  function open() {
    onOpen?.();
    if (!unread) return;
    // Fire and forget: the page the link opens doesn't wait on it. The
    // refresh updates the bell's badge and the lists.
    void markNotificationRead(notification.id).then(() => router.refresh());
  }

  const content = (
    <>
      <span
        aria-hidden={!unread}
        className={cn(
          "mt-2 size-2 shrink-0 rounded-full",
          unread ? "bg-primary" : "bg-transparent",
        )}
      />
      {unread && <span className="sr-only">{t("unread")}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 text-start">
        <span
          className={cn(
            "text-[15px] leading-snug text-foreground",
            unread ? "font-semibold" : "font-medium",
          )}
        >
          {title}
        </span>
        <span className="text-sm leading-relaxed text-foreground-2">
          {body}
        </span>
        <time
          dateTime={notification.created_at}
          suppressHydrationWarning
          className="text-[13px] text-muted-foreground"
        >
          {variant === "popover"
            ? format.relativeTime(createdAt, new Date())
            : format.dateTime(createdAt, {
                year: "numeric",
                month: "short",
                day: "numeric",
                ...TIME_24,
                timeZone: EVENT_TIME_ZONE,
              })}
        </time>
      </span>
    </>
  );

  const className = cn(
    "flex w-full items-start gap-3 transition-colors",
    variantClassNames[variant],
    variant === "page" && (unread ? "border-primary/40" : "border-border"),
    (href || unread) && "cursor-pointer hover:bg-white/5",
  );

  return (
    <li>
      {href ? (
        <Link href={href} onClick={open} className={className}>
          {content}
        </Link>
      ) : unread ? (
        <button type="button" onClick={open} className={className}>
          {content}
        </button>
      ) : (
        <div className={className}>{content}</div>
      )}
    </li>
  );
}
