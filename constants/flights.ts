import type { StaticImageData } from "next/image";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import hajar from "@/public/images/exp-hajar.png";
import alainCity from "@/public/images/exp-alain-city.png";
import nightLights from "@/public/images/exp-night-lights.png";

// Scenic trial flights, shared by the Trial flights page and the gift
// builder. Each key maps to `ScenicFlights.<key>`; `id` is the URL slug.
export type ScenicFlightKey =
  | "sunriseDesert"
  | "desertSunset"
  | "hajarMountains"
  | "alainCity"
  | "nightLights";

// Each type maps to `Pages.TrialFlights.filters.<type>`.
export const scenicFlightTypes = [
  "desert",
  "mountain",
  "city",
  "sunrise",
  "night",
] as const;

export type ScenicFlightType = (typeof scenicFlightTypes)[number];

export type ScenicFlight = {
  key: ScenicFlightKey;
  id: string;
  type: ScenicFlightType;
  durationMin: number;
  pricePerSeatAed: number;
  image: StaticImageData;
};

export const scenicFlights: ScenicFlight[] = [
  {
    key: "sunriseDesert",
    id: "sunrise-desert",
    type: "sunrise",
    durationMin: 50,
    pricePerSeatAed: 600,
    image: sunriseDesert,
  },
  {
    key: "desertSunset",
    id: "desert-sunset",
    type: "desert",
    durationMin: 60,
    pricePerSeatAed: 650,
    image: desertSunset,
  },
  {
    key: "hajarMountains",
    id: "hajar-mountains",
    type: "mountain",
    durationMin: 45,
    pricePerSeatAed: 550,
    image: hajar,
  },
  {
    key: "alainCity",
    id: "alain-city",
    type: "city",
    durationMin: 30,
    pricePerSeatAed: 400,
    image: alainCity,
  },
  {
    key: "nightLights",
    id: "night-lights",
    type: "night",
    durationMin: 40,
    pricePerSeatAed: 500,
    image: nightLights,
  },
];

export const getScenicFlight = (key: string) =>
  scenicFlights.find((flight) => flight.key === key) ?? scenicFlights[0];

// TODO: the flight booking pages are not built yet.
export const scenicFlightHref = (id: string) => `/trial-flights/${id}`;
