"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { onForegroundMessage } from "@/lib/firebase";
import { fetchLatestNotifications } from "@/lib/latest-notifications";
import { useNotificationCheck } from "@/hooks/use-notification-check";
import {
  detectPushState,
  registerThisBrowser,
  usePushState,
} from "@/lib/push-client";
import type { AppNotification } from "@/types/notifications";

const showToast = ({ id, title, body }: AppNotification, lang: "en" | "ar") =>
  toast(title[lang] || title.en, { id, description: body[lang] || body.en });

// A push carries one language, the account's. Its inbox message has both, so
// this finds it to show the toast in the page's language.
async function findInInbox(title: string, body?: string) {
  const latest = await fetchLatestNotifications();
  return latest?.find(
    (item) =>
      [item.title.en, item.title.ar].includes(title) &&
      (!body || [item.body.en, item.body.ar].includes(body)),
  );
}

// Renders nothing. Once the member has allowed notifications it saves this
// browser's token on their account and shows pushes that arrive while the
// site is open as a toast. Without push (not allowed, not supported, or the
// browser could not be registered) it checks for new ones every minute
// instead. Mounted only for signed-in members.
export default function PushProvider({
  latest,
}: {
  // The newest notifications of this render; null when they failed to load.
  latest: AppNotification[] | null;
}) {
  const state = usePushState();
  const router = useRouter();
  const lang = useLocale() === "ar" ? "ar" : "en";
  const [registered, setRegistered] = useState(false);

  useNotificationCheck(!registered, latest, (notifications) => {
    notifications.forEach((notification) => showToast(notification, lang));
    // Updates the bell's badge and the lists.
    router.refresh();
  });

  useEffect(() => {
    void detectPushState();
  }, []);

  useEffect(() => {
    if (state !== "granted") return;

    registerThisBrowser()
      .then(() => setRegistered(true))
      .catch((error) =>
        console.error("[push] Could not register this browser", error),
      );

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = onForegroundMessage(async (payload) => {
        const title = payload.notification?.title ?? payload.data?.title;
        const body = payload.notification?.body ?? payload.data?.body;
        if (title) {
          const message = await findInInbox(title, body);
          if (message) showToast(message, lang);
          else toast(title, { description: body });
        }
        // Updates the bell's badge and the lists.
        router.refresh();
      });
    } catch (error) {
      console.error("[push] Could not listen for messages", error);
    }

    return () => unsubscribe?.();
  }, [state, router, lang]);

  return null;
}
