import { useSyncExternalStore } from "react";
import { registerPushDevice } from "@/lib/api/notifications";
import { fetchPushToken, isPushSupported } from "@/lib/firebase";

// Browser only. Where this browser stands with web push, shared by the
// provider (which registers the token) and the opt-in buttons.
export type PushState =
  // Not checked yet, and on the server.
  | "unknown"
  | "unsupported"
  | "default"
  | "denied"
  | "granted";

let state: PushState = "unknown";
const listeners = new Set<() => void>();

function setState(next: PushState) {
  if (next === state) return;
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const usePushState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => "unknown" as const,
  );

export async function detectPushState() {
  if (!(await isPushSupported())) return setState("unsupported");
  setState(Notification.permission);
}

// Asks the browser for permission; only call it from a click (Safari and
// Chrome ignore or penalise prompts without one).
export async function enablePush() {
  if (!(await isPushSupported())) return setState("unsupported");
  setState(await Notification.requestPermission());
}

// Saves this browser's token on the account. The API upserts by token, so
// it is safe on every load; it also re-adds a device the API dropped when
// the member signed out.
export async function registerThisBrowser() {
  const token = await fetchPushToken();
  if (!token) throw new Error("No push token");
  const result = await registerPushDevice(
    token,
    `Web (${navigator.platform || "browser"})`,
  );
  // An action result, not a throw: surface it to the provider's catch.
  if (!result.ok) throw new Error(result.message);
}
