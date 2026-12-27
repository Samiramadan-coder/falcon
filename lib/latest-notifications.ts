import type { AppNotification } from "@/types/notifications";

// Browser only: the newest notifications, or null when they can't be loaded.
export async function fetchLatestNotifications(
  signal?: AbortSignal,
): Promise<AppNotification[] | null> {
  try {
    const response = await fetch("/api/notifications", { signal });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
