import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import type { AddOn, AddOnListResponse } from "@/types/add-ons";

export const ADD_ONS_TAG = "add-ons";

// Dashboard edits show within a minute, like the business settings.
const REVALIDATE_SECONDS = 30;

// The extras offered with a booking, archived ones left out, in the
// dashboard's order. Public and the same in every language, so it skips the
// auth cookie and pins the locale: one shared cache entry for everyone.
//
// Add-ons are optional, so if the API is down this returns [] and the
// booking goes on without them.
export const getAddOns = cache(async (): Promise<AddOn[]> => {
  try {
    const { data } = await api.get<AddOnListResponse>("/v1/add-ons", {
      auth: false,
      locale: "en",
      next: { revalidate: REVALIDATE_SECONDS, tags: [ADD_ONS_TAG] },
    });
    return data.add_ons
      .filter((addOn) => !addOn.archived)
      .toSorted((a, b) => a.sort_order - b.sort_order);
  } catch (error) {
    unstable_rethrow(error);
    console.error("[add-ons] failed to load", error);
    return [];
  }
});
