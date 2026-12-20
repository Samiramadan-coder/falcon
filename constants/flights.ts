import type { StaticImageData } from "next/image";
import { bookingStepHref, trialBookingBase } from "@/constants/booking";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import hajar from "@/public/images/exp-hajar.png";
import alainCity from "@/public/images/exp-alain-city.png";
import nightLights from "@/public/images/exp-night-lights.png";

// The scenic flights named in the home page's reviews. Each key maps to
// `ScenicFlights.<key>`.
export type ScenicFlightKey =
  | "sunriseDesert"
  | "desertSunset"
  | "hajarMountains";

// Our photos of the trial flights, shown on the home page and in the gift
// builder while the API has none for a route. `id` is the route's URL slug.
type ScenicFlight = {
  id: string;
  image: StaticImageData;
};

export const scenicFlights: ScenicFlight[] = [
  {
    id: "sunrise-desert",
    image: sunriseDesert,
  },
  {
    id: "desert-sunset",
    image: desertSunset,
  },
  {
    id: "hajar-mountains",
    image: hajar,
  },
  {
    id: "alain-city",
    image: alainCity,
  },
  {
    id: "night-lights",
    image: nightLights,
  },
];

export const scenicFlightHref = (slug: string) => `/trial-flights/${slug}`;

// Booking step 1 (details), the same steps as booking an aircraft. Members
// only (PROTECTED_ROUTES).
export const scenicFlightBookingHref = (slug: string) =>
  bookingStepHref(trialBookingBase(slug), "details");
