import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { getAuthToken } from "@/lib/api/auth-token";
import type { MyMembership, MyMembershipResponse } from "@/types/membership";

// The signed-in user's membership, or null for visitors. Safe on public
// pages: a rejected token gives null instead of a sign-in redirect. Cached
// per request, so every component on the page shares one call.
export const getMyMembership = cache(async (): Promise<MyMembership | null> => {
  if (!(await getAuthToken())) return null;

  try {
    const { data } = await api.get<MyMembershipResponse>("/v1/me/membership", {
      skipAuthRedirect: true,
    });
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

// Active = a membership exists and the API doesn't flag it as inactive (an
// application under review or an expired year still has a record).
export function isMembershipActive(info: MyMembership | null): boolean {
  return (
    !!info?.membership &&
    !info.self_fly.reasons.includes("membership_not_active")
  );
}

// Whether to point this visitor at the membership page: visitors and
// signed-in users without an active membership.
export async function shouldPromoteMembership(): Promise<boolean> {
  return !isMembershipActive(await getMyMembership());
}
