import type { StaticImageData } from "next/image";
import lightSport from "@/public/images/fleet-lsa.png";
import gyro from "@/public/images/fleet-gyro.png";
import paramotor from "@/public/images/fleet-paramotor.png";

// Each type maps to `Pages.Fleet.filters.<type>`.
export const aircraftTypes = ["lsa", "gyrocopter", "paramotor"] as const;

export type AircraftType = (typeof aircraftTypes)[number];

export type Aircraft = {
  key: "slingTsi" | "autogyroCalidus" | "paramotorTrike";
  id: string;
  type: AircraftType;
  // The most people on board, with or without a Falcons pilot.
  seats: number;
  speedKmh: number;
  priceAedPerHour: number;
  // Bookable as an hourly flight with a Falcons pilot (adds the pilot fee).
  withPilot: boolean;
  image: StaticImageData;
};

// Each key maps to `Pages.Fleet.aircraft.<key>`; `id` is the URL slug.
export const aircraft: Aircraft[] = [
  {
    key: "slingTsi",
    id: "sling-tsi",
    type: "lsa",
    seats: 2,
    speedKmh: 250,
    priceAedPerHour: 450,
    withPilot: true,
    image: lightSport,
  },
  {
    key: "autogyroCalidus",
    id: "autogyro-calidus",
    type: "gyrocopter",
    seats: 2,
    speedKmh: 140,
    priceAedPerHour: 380,
    withPilot: true,
    image: gyro,
  },
  {
    key: "paramotorTrike",
    id: "paramotor-trike",
    type: "paramotor",
    seats: 1,
    speedKmh: 60,
    priceAedPerHour: 280,
    withPilot: false,
    image: paramotor,
  },
];

// TODO: the aircraft detail and booking pages are not built yet.
export const aircraftHref = (id: string) => `/fleet/${id}`;
