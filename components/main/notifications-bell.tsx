"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { SheetClose } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import PushOptIn from "@/components/notifications/push-opt-in";
import NotificationItem from "@/components/notifications/notification-item";
import MarkAllReadButton from "@/components/notifications/mark-all-read-button";
import type { AppNotification } from "@/types/notifications";

const bellClassName =
  "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-foreground/35 bg-transparent text-foreground outline-none transition-colors hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-ring/50";

function UnreadBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <Badge
      aria-hidden="true"
      className="pointer-events-none absolute -inset-e-1 -top-1 h-4.5 min-w-4.5 px-1 text-[11px] font-bold"
    >
      {count > 99 ? "99+" : count}
    </Badge>
  );
}

// The header bell. On desktop it opens the newest messages; in the mobile
// menu (`asLink`, inside the Sheet) it goes straight to /notifications. The data comes from the
// server (NotificationsBellServer), so router.refresh() keeps it current.
export default function NotificationsBell({
  notifications,
  unreadCount,
  asLink,
}: {
  notifications: AppNotification[];
  unreadCount: number;
  asLink?: boolean;
}) {
  const t = useTranslations("Pages.Notifications");
  const [open, setOpen] = useState(false);

  // The badge counts the whole inbox, the popover lists only the newest few.
  const moreUnread =
    unreadCount - notifications.filter(({ read }) => !read).length;

  const label =
    unreadCount > 0 ? t("bellUnread", { count: unreadCount }) : t("title");

  if (asLink) {
    // Only the mobile menu asks for this, so tapping it closes the menu.
    return (
      <SheetClose asChild>
        <Link
          href="/notifications"
          aria-label={label}
          className={bellClassName}
        >
          <Bell aria-hidden="true" className="size-4.5" />
          <UnreadBadge count={unreadCount} />
        </Link>
      </SheetClose>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={label} className={bellClassName}>
          <Bell aria-hidden="true" className="size-4.5" />
          <UnreadBadge count={unreadCount} />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 text-foreground"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="text-[15px] font-semibold">{t("title")}</h2>
          <MarkAllReadButton
            disabled={unreadCount === 0}
            className="h-8 px-3 text-[13px]"
          />
        </div>

        {notifications.length ? (
          <ScrollArea className="*:data-[slot=scroll-area-viewport]:max-h-96">
            <ul>
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  variant="popover"
                  onOpen={() => setOpen(false)}
                />
              ))}
            </ul>
          </ScrollArea>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-foreground-2">
            {t("empty.all")}
          </p>
        )}

        <PushOptIn className="m-3 flex-col items-stretch" />

        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="border-t border-border px-4 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-white/5"
        >
          {t("viewAll")}
          {moreUnread > 0 && (
            <span className="block text-[13px] font-normal text-foreground-2">
              {t("moreUnread", { count: moreUnread })}
            </span>
          )}
        </Link>
      </PopoverContent>
    </Popover>
  );
}
