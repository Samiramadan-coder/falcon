import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { DEFAULT_BUSINESS_SETTINGS } from "@/lib/business-settings-shared";
import type {
  BusinessSettings,
  BusinessSettingsResponse,
} from "@/types/business-settings";

export const BUSINESS_SETTINGS_TAG = "business-settings";

// Same window as the site config: dashboard edits show within a minute.
const REVALIDATE_SECONDS = 30;

// Business rules from the dashboard (VAT, booking window, opening days, fees,
// gift limits…). Public and the same in every language, so the request skips
// the auth cookie and pins the locale: one shared Data Cache entry for
// everyone. React's cache() dedupes it within a request.
//
// Falls back to DEFAULT_BUSINESS_SETTINGS if the API is down, so callers
// never deal with null.
export const getBusinessSettings = cache(
  async (): Promise<BusinessSettings> => {
    try {
      const { data } = await api.get<BusinessSettingsResponse>(
        "/v1/settings",
        {
          auth: false,
          locale: "en",
          next: { revalidate: REVALIDATE_SECONDS, tags: [BUSINESS_SETTINGS_TAG] },
        },
      );
      return data.settings;
    } catch (error) {
      unstable_rethrow(error);
      console.error("[business-settings] failed to load", error);
      return DEFAULT_BUSINESS_SETTINGS;
    }
  },
);
