import { notificationHref } from "@/lib/notification-links";

// Firebase's background-message worker. It lives at the site root so it can
// control every page, and is served by a route (not public/) because it needs
// the NEXT_PUBLIC_FIREBASE_* values, which a static file can't read.
// Keep the version in step with the "firebase" dependency.
const FIREBASE_VERSION = "13.5.1";

export const dynamic = "force-static";

export function GET() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  // The same mapping the site uses, so a tap on a push opens the right page.
  const script = `
importScripts("https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-messaging-compat.js");

firebase.initializeApp(${JSON.stringify(config)});
const messaging = firebase.messaging();
const toHref = (${notificationHref.toString()});

// Data-only messages. One with a "notification" block is shown by the SDK.
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;
  const data = payload.data || {};
  const title = data.title || "EFA";
  self.registration.showNotification(title, {
    body: data.body || "",
    icon: "/logo.png",
    data: { path: toHref({ url: data.url }) || "/notifications" },
  });
});

self.addEventListener("notificationclick", (event) => {
  const path = (event.notification.data && event.notification.data.path) || "/notifications";
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => "focus" in client);
      if (open) {
        return open.focus().then(() => open.navigate && open.navigate(path));
      }
      return self.clients.openWindow(path);
    }),
  );
});
`;

  return new Response(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/",
    },
  });
}
