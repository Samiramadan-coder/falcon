"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { onForegroundMessage } from "@/lib/firebase";
import {
  detectPushState,
  registerThisBrowser,
  usePushState,
} from "@/lib/push-client";

// Renders nothing. Once the member has allowed notifications it saves this
// browser's token on their account and shows pushes that arrive while the
// site is open as a toast. Mounted only for signed-in members.
export default function PushProvider() {
  const state = usePushState();
  const router = useRouter();

  useEffect(() => {
    void detectPushState();
  }, []);

  useEffect(() => {
    if (state !== "granted") return;

    registerThisBrowser().catch((error) =>
      console.error("[push] Could not register this browser", error),
    );

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = onForegroundMessage((payload) => {
        const title = payload.notification?.title ?? payload.data?.title;
        const body = payload.notification?.body ?? payload.data?.body;
        if (title) toast(title, { description: body });
        // Updates the bell's badge and the lists.
        router.refresh();
      });
    } catch (error) {
      console.error("[push] Could not listen for messages", error);
    }

    return () => unsubscribe?.();
  }, [state, router]);

  return null;
}
