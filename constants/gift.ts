import type { StaticImageData } from "next/image";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import hajar from "@/public/images/exp-hajar.png";
import alainCity from "@/public/images/exp-alain-city.png";
import nightLights from "@/public/images/exp-night-lights.png";

export const giftConfig = {
  amountPresetsAed: [250, 500, 1000],
  minAmountAed: 100,
  maxAmountAed: 10000,
  defaultAmountAed: 500,
  messageMax: 200,
  maxSeats: 8,
  validityMonths: 12,
  // VAT applies to experience vouchers only; value vouchers carry none.
  vatRate: 0.05,
  valueImage: desertSunset,
} as const;

// Each key maps to `ScenicFlights.<key>`.
export type ScenicFlightKey =
  | "sunriseDesert"
  | "desertSunset"
  | "hajarMountains"
  | "alainCity"
  | "nightLights";

export const scenicFlights: {
  key: ScenicFlightKey;
  durationMin: number;
  pricePerSeatAed: number;
  image: StaticImageData;
}[] = [
  {
    key: "sunriseDesert",
    durationMin: 50,
    pricePerSeatAed: 600,
    image: sunriseDesert,
  },
  {
    key: "desertSunset",
    durationMin: 60,
    pricePerSeatAed: 650,
    image: desertSunset,
  },
  {
    key: "hajarMountains",
    durationMin: 45,
    pricePerSeatAed: 550,
    image: hajar,
  },
  { key: "alainCity", durationMin: 30, pricePerSeatAed: 400, image: alainCity },
  {
    key: "nightLights",
    durationMin: 40,
    pricePerSeatAed: 500,
    image: nightLights,
  },
];

export const getScenicFlight = (key: string) =>
  scenicFlights.find((flight) => flight.key === key) ?? scenicFlights[0];
