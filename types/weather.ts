import type { AircraftCategory } from "@/types/fleet";

// How the airfield's limits rate a reading for an aircraft category.
export type WeatherStatus = "good" | "caution" | "no_flying";

// The limits behind a caution or no_flying status.
export type WeatherReason = "wind" | "gusts" | "visibility" | "temperature";

// Knots, km and °C; times in UAE time (+04:00).
export type WeatherReading = {
  // "13:00"
  time: string;
  starts_at: string;
  wind_kt: number;
  gust_kt: number;
  wind_direction_deg: number;
  visibility_km: number;
  temperature_c: number;
  // Text is translated by Accept-Language.
  condition: { code: string; text: string };
};

export type WeatherLocation = {
  name: string;
  icao: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

// GET /v1/weather/now.
export type WeatherNow = {
  location: WeatherLocation;
  provider: string;
  current: WeatherReading;
  aircraft_types: {
    category: AircraftCategory;
    status: WeatherStatus;
    reasons: WeatherReason[];
  }[];
};

export type WeatherHour = WeatherReading & {
  ends_at: string;
  status: WeatherStatus;
  reasons: WeatherReason[];
};

// GET /v1/weather/slots: one entry per opening hour of `date`.
export type WeatherSlots = {
  date: string;
  category: AircraftCategory;
  location: WeatherLocation;
  open_time: string;
  close_time: string;
  hours: WeatherHour[];
};

export type WeatherNowResponse = {
  success: boolean;
  message: string;
  data: WeatherNow;
};

export type WeatherSlotsResponse = {
  success: boolean;
  message: string;
  data: WeatherSlots;
};
