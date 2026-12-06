import "server-only";

import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import type { AircraftCategory } from "@/types/fleet";
import type {
  WeatherNow,
  WeatherNowResponse,
  WeatherSlots,
  WeatherSlotsResponse,
} from "@/types/weather";

// The API caches the provider for 20 minutes; we re-ask a bit more often so
// a fresh reading shows soon after it lands.
const REVALIDATE_SECONDS = 600;

// Public and the same for everyone, so no auth cookie: one shared cache
// entry. Null when the provider is down (503) or the API fails, so the
// widget drops out instead of taking the home page with it.
export async function getWeatherNow(): Promise<WeatherNow | null> {
  try {
    const { data } = await api.get<WeatherNowResponse>("/v1/weather/now", {
      auth: false,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    return data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[weather] now failed to load", error);
    return null;
  }
}

// Today's opening hours rated for one aircraft category. Null on failure.
export async function getWeatherSlots(
  category: AircraftCategory,
): Promise<WeatherSlots | null> {
  try {
    const { data } = await api.get<WeatherSlotsResponse>("/v1/weather/slots", {
      query: { category },
      auth: false,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    return data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[weather] slots for ${category} failed to load`, error);
    return null;
  }
}
