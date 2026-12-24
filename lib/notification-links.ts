import type { NotificationLink } from "@/types/notifications";

// The app's efa:// deep links as pages of this site, without the locale (the
// next-intl Link adds it). Null for a link with no page here, so the
// notification is shown but not clickable.
//
//   efa://bookings/EFA-FL-00001            → /my-bookings/EFA-FL-00001
//   efa://academy/applications/EFA-AP-00001 → /my-courses/applications/EFA-AP-00001
export function notificationHref(
  link: Pick<NotificationLink, "url"> | null | undefined,
): string | null {
  if (!link?.url) return null;

  const match = /^efa:\/\/([^?#]*)/.exec(link.url);
  if (!match) return null;

  const [area, ...rest] = match[1].split("/").filter(Boolean);
  const tail = rest.join("/");
  const withTail = (base: string) => (tail ? `${base}/${tail}` : base);

  switch (area) {
    case "bookings":
      return withTail("/my-bookings");
    case "tickets":
    case "events": {
      // efa://events/tickets/EFA-EV-00001 (or tickets/EFA-EV-00001): the
      // registration's page; efa://events/{slug}: the event itself.
      const reference = rest.find((part) => /^EFA-EV-/i.test(part));
      if (reference) return `/tickets/${reference}`;
      if (area === "events" && rest.length === 1) return `/events/${tail}`;
      return "/tickets";
    }
    case "wallet":
      return "/wallet";
    case "invoices":
      return "/invoices";
    case "refunds":
      return "/refunds";
    case "gifts":
      return "/my-gifts";
    case "documents":
      return "/more/documents";
    case "membership":
      return "/membership";
    case "notifications":
      return "/notifications";
    case "academy": {
      // academy/applications/{ref} and academy/enrollments/{ref}.
      const [kind, reference] = rest;
      if ((kind === "applications" || kind === "enrollments") && reference) {
        return `/my-courses/${kind}/${reference}`;
      }
      return "/my-courses";
    }
    default:
      return null;
  }
}
