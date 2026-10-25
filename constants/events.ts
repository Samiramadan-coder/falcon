import desertFlyIn from "@/public/images/event-desert-flyin.png";
import openDay from "@/public/images/event-open-day.png";
import airshow from "@/public/images/event-airshow.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import hajar from "@/public/images/exp-hajar.png";
import gallery1 from "@/public/images/gallery-1.png";
import gallery2 from "@/public/images/gallery-2.png";
import gallery3 from "@/public/images/gallery-3.png";
import gallery4 from "@/public/images/gallery-4.png";
import gallery5 from "@/public/images/gallery-5.png";
import gallery6 from "@/public/images/gallery-6.png";

// Each key maps to `Pages.Events.items.<key>`. Times stay as written in both
// locales, like the rest of the club's schedule.
// TODO: remaining spots should come from the bookings API.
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

// Each key maps to `Pages.Events.past.<key>`.
export const pastEvents = [
  {
    key: "springFlyIn",
    id: "spring-fly-in-2026",
    date: "2026-03-14",
    image: desertSunset,
    gallery: [gallery1, gallery2, gallery3],
    badge: "completed",
  },
  {
    key: "graduation",
    id: "academy-graduation-2025",
    date: "2025-12-05",
    image: hajar,
    gallery: [gallery4, gallery5, gallery6],
    badge: "soldOut",
  },
] as const;

export type PastEvent = (typeof pastEvents)[number];

// TODO: the event detail page is not built yet.
export const eventHref = (id: string) => `/events/${id}`;
