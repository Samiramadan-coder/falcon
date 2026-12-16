import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
} from "firebase/messaging";

// Browser only (web push). Each NEXT_PUBLIC_ variable is written out in full
// so Next can inline it.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

export const SERVICE_WORKER_PATH = "/firebase-messaging-sw.js";

const isConfigured = () =>
  Boolean(config.apiKey && config.projectId && config.appId && vapidKey);

// Needs a secure context, service workers and the Push API: not Safari
// outside an installed web app, not private windows in some browsers.
export async function isPushSupported(): Promise<boolean> {
  if (typeof window === "undefined" || !isConfigured()) return false;
  if (!("Notification" in window) || !("serviceWorker" in navigator)) {
    return false;
  }
  return isSupported().catch(() => false);
}

function messaging() {
  const app = getApps().length ? getApp() : initializeApp(config);
  return getMessaging(app);
}

// This browser's FCM token, or null without permission or support. Call it
// after Notification.permission is "granted".
export async function fetchPushToken(): Promise<string | null> {
  if (!(await isPushSupported())) return null;
  if (Notification.permission !== "granted") return null;

  const registration = await navigator.serviceWorker.register(
    SERVICE_WORKER_PATH,
  );
  // getToken needs an active worker.
  await navigator.serviceWorker.ready;

  return getToken(messaging(), {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
}

// Messages that arrive while the site is open; returns the unsubscribe.
export function onForegroundMessage(
  handler: (payload: MessagePayload) => void,
): () => void {
  return onMessage(messaging(), handler);
}
