import gallery1 from "@/public/images/gallery-1.png";
import gallery2 from "@/public/images/gallery-2.png";
import gallery3 from "@/public/images/gallery-3.png";
import gallery4 from "@/public/images/gallery-4.png";
import gallery5 from "@/public/images/gallery-5.png";
import type { ScenicFlightKey } from "./flights";

// Heading ticks on the hero's compass strip; runway headings are highlighted.
export const compassTicks = [
  "N",
  "030",
  "060",
  "E",
  "120",
  "150",
  "S",
  "210",
  "240",
  "W",
  "300",
  "330",
  "N",
] as const;
export const runwayHeadings: Record<string, string> = {
  "150": "RWY 15",
  "330": "RWY 33",
};

// Quick booking. Each key maps to `Pages.Home.booking.experiences.<key>`;
// `guests` is the most passengers that experience takes. Each one is left
// out while its page (or `feature`) is switched off.
export const bookingExperiences = [
  { key: "pilot", href: "/fleet", guests: 1 },
  { key: "selffly", href: "/fleet", guests: 2, feature: "selfFly" },
  { key: "trial", href: "/trial-flights", guests: 3 },
  { key: "academy", href: "/academy", guests: 1 },
] as const;

export type BookingExperience = (typeof bookingExperiences)[number]["key"];

// Daily departure slots; the first one is labelled as the sunrise flight.
export const bookingTimeSlots = [
  "07:00",
  "08:30",
  "10:00",
  "11:30",
  "14:00",
  "15:30",
  "17:00",
] as const;

// Each key maps to `Pages.Home.runway.steps.<key>`; `left` places the marker
// along the runway photo.
export const runwaySteps = [
  { key: "pick", left: "14%" },
  { key: "slot", left: "38%" },
  { key: "pay", left: "62%" },
  { key: "qr", left: "86%" },
] as const;

// Each key maps to `Pages.Home.academy.journey.<key>`.
export const traineeJourney = [
  "preApproval",
  "medical",
  "enrolment",
  "lessons",
  "flying",
  "checkride",
  "certificate",
] as const;

// How many academy courses the home page lists (the first ones in the API's
// sort_order).
export const HOME_COURSE_COUNT = 4;

// How many upcoming events the home page shows.
export const HOME_EVENT_COUNT = 3;

// TODO: replace the sample with the signed-in member's wallet once it exists.
export const samplePoints = {
  tier: "silver",
  next: "gold",
  points: 3200,
  target: 5000,
} as const;

// Each key maps to `Pages.Home.proof.stats.<key>`; values read the same in
// both languages.
export const proofStats = [
  { key: "runway", value: "15/33" },
  { key: "types", value: "3" },
  { key: "gcaa", value: "GCAA" },
  { key: "firstTakeoff", value: "6:00" },
] as const;

// Each key maps to `Pages.Home.proof.testimonials.<key>`.
export const testimonials = [
  { key: "hessa", flight: "sunriseDesert" },
  { key: "noura", flight: "desertSunset" },
  { key: "khalid", flight: "hajarMountains" },
] as const satisfies readonly { key: string; flight: ScenicFlightKey }[];

// Each key maps to `Pages.Home.proof.gallery.<key>` (the photo's caption).
export const homeGallery = [
  { key: "p1", image: gallery1 },
  { key: "p2", image: gallery2 },
  { key: "p3", image: gallery3 },
  { key: "p4", image: gallery4 },
  { key: "p5", image: gallery5 },
] as const;
