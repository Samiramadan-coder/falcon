import desertFlyIn from "@/public/images/event-desert-flyin.png";
import openDay from "@/public/images/event-open-day.png";
import airshow from "@/public/images/event-airshow.png";

// The home page teaser; the Events page reads them from the API instead.
// Each key maps to `Pages.Events.items.<key>`; `id` is the URL slug. Times
// stay as written in both locales, like the rest of the club's schedule.
export const upcomingEvents = [
  {
    key: "desertFlyIn",
    id: "desert-fly-in",
    date: "2026-10-03",
    time: "4:00 PM – 7:00 PM",
    image: desertFlyIn,
    spotsRemaining: 30,
    priceAed: 0,
  },
  {
    key: "openDay",
    id: "open-day-al-ain",
    date: "2026-10-17",
    time: "10:00 AM – 2:00 PM",
    image: openDay,
    spotsRemaining: 60,
    priceAed: 0,
  },
  {
    key: "airshow",
    id: "airshow-exhibition",
    date: "2026-11-07",
    time: "3:00 PM – 6:00 PM",
    image: airshow,
    spotsRemaining: 15,
    priceAed: 150,
  },
] as const;

export type UpcomingEvent = (typeof upcomingEvents)[number];

// Event times are shown on the club's clock, wherever the server runs.
export const EVENT_TIME_ZONE = "Asia/Dubai";

// The event detail page; the API also takes the numeric id.
export const eventHref = (slug: string) => `/events/${slug}`;
