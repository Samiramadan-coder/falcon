import { useEffect, useEffectEvent, useRef } from "react";
import { fetchLatestNotifications } from "@/lib/latest-notifications";
import type { AppNotification } from "@/types/notifications";

const CHECK_EVERY_MS = 60_000;

// Looks for new notifications once a minute, only while the tab is visible,
// and hands the unread ones that arrived since the last look to `onNew`,
// oldest first. `initial` is what the page was rendered with; null when that
// failed, so the first look only takes note of what is there.
export function useNotificationCheck(
  enabled: boolean,
  initial: AppNotification[] | null,
  onNew: (notifications: AppNotification[]) => void,
) {
  const known = useRef<Set<string> | null>(
    initial && new Set(initial.map(({ id }) => id)),
  );
  const checkedAt = useRef<number | null>(null);
  const handleNew = useEffectEvent(onNew);

  useEffect(() => {
    if (!enabled) return;

    let busy = false;
    const abort = new AbortController();
    checkedAt.current ??= Date.now();

    async function check() {
      if (busy || document.hidden) return;
      busy = true;
      checkedAt.current = Date.now();
      const latest = await fetchLatestNotifications(abort.signal);
      busy = false;
      // Offline or a hiccup: the next look tries again.
      if (!latest || abort.signal.aborted) return;

      const seen = known.current;
      known.current = new Set([...(seen ?? []), ...latest.map(({ id }) => id)]);
      if (!seen) return;

      const fresh = latest.filter(({ id, read }) => !read && !seen.has(id));
      if (fresh.length) handleNew(fresh.reverse());
    }

    // Back on the tab after a while: don't wait for the next tick.
    function onVisible() {
      if (Date.now() - (checkedAt.current ?? 0) >= CHECK_EVERY_MS) void check();
    }

    const timer = window.setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      abort.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled]);
}
