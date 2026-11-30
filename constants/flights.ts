import type { StaticImageData } from "next/image";
import { bookingStepHref, trialBookingBase } from "@/constants/booking";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import hajar from "@/public/images/exp-hajar.png";
import alainCity from "@/public/images/exp-alain-city.png";
import nightLights from "@/public/images/exp-night-lights.png";

// Scenic trial flights for the gift builder and the home page; the Trial
// flights page reads them from the API instead. Each key maps to
// `ScenicFlights.<key>`; `id` is the URL slug.
export type ScenicFlightKey =
  | "sunriseDesert"
  | "desertSunset"
  | "hajarMountains"
  | "alainCity"
  | "nightLights";

export type ScenicFlight = {
  key: ScenicFlightKey;
  id: string;
  durationMin: number;
  pricePerSeatAed: number;
  image: StaticImageData;
};

export const scenicFlights: ScenicFlight[] = [
  {
    key: "sunriseDesert",
    id: "sunrise-desert",
    durationMin: 50,
    pricePerSeatAed: 600,
    image: sunriseDesert,
  },
  {
    key: "desertSunset",
    id: "desert-sunset",
    durationMin: 60,
    pricePerSeatAed: 650,
    image: desertSunset,
  },
  {
    key: "hajarMountains",
    id: "hajar-mountains",
    durationMin: 45,
    pricePerSeatAed: 550,
    image: hajar,
  },
  {
    key: "alainCity",
    id: "alain-city",
    durationMin: 30,
    pricePerSeatAed: 400,
    image: alainCity,
  },
  {
    key: "nightLights",
    id: "night-lights",
    durationMin: 40,
    pricePerSeatAed: 500,
    image: nightLights,
  },
];

export const getScenicFlight = (key: string) =>
  scenicFlights.find((flight) => flight.key === key) ?? scenicFlights[0];

export const scenicFlightHref = (slug: string) => `/trial-flights/${slug}`;

// Booking step 1 (details), the same steps as booking an aircraft. Members
// only (PROTECTED_ROUTES).
export const scenicFlightBookingHref = (slug: string) =>
  bookingStepHref(trialBookingBase(slug), "details");
