import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { getAuthToken } from "@/lib/api/auth-token";
import {
  membershipPathways,
  membershipSteps,
  type PathwayPrices,
} from "@/constants/membership";
import { getCourses } from "@/lib/academy";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed, withVat } from "@/lib/business-settings-shared";
import type {
  MembershipDocument,
  MembershipStage,
  MyMembership,
  MyMembershipResponse,
} from "@/types/membership";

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

// Each pathway's price, from its Academy course (the one whose `pathway` is
// the pathway's code), so the membership pages show what enrolling costs.
// Cached per request. A missing course, or a failed call, leaves it null.
export const getPathwayPrices = cache(async (): Promise<PathwayPrices> => {
  const [courses, settings] = await Promise.all([
    getCourses().catch(() => []),
    getBusinessSettings(),
  ]);

  return Object.fromEntries(
    membershipPathways.map(({ key, code }) => {
      const course = courses.find((item) => item.pathway === code);
      if (!course) return [key, null];
      const amount = toAed(course.price);
      return [key, { amount, total: withVat(amount, settings) }];
    }),
  ) as PathwayPrices;
});

// Active = a membership exists and the API doesn't flag it as inactive (an
// application under review or an expired year still has a record).
export function isMembershipActive(info: MyMembership | null): boolean {
  return (
    !!info?.membership &&
    !info.self_fly.reasons.includes("membership_not_active")
  );
}

// Stages from which a new application can start: the last one was refused.
const CAN_REAPPLY = new Set<MembershipStage>(["rejected"]);

// Whether the apply form is open to this user: no membership yet, or the last
// application was rejected.
export function canApplyForMembership(info: MyMembership | null): boolean {
  return !info?.membership || CAN_REAPPLY.has(info.membership.stage);
}

// Document statuses staff send back to the member, who uploads a new file.
const NEEDS_CHANGE = new Set<MembershipDocument["status"]>([
  "change_requested",
  "rejected",
]);

// The current documents staff asked the member to replace, ID first.
export function documentsNeedingChange(
  info: MyMembership | null,
): MembershipDocument[] {
  if (!info) return [];
  const { personal, licence, medical } = info.documents;
  return [personal, licence, medical].filter(
    (document): document is MembershipDocument =>
      !!document && NEEDS_CHANGE.has(document.status),
  );
}

export type MembershipStatus =
  | "notMember"
  | "underReview"
  | "medical"
  | "pathway"
  | "pathwayInProgress"
  | "fee"
  | "changesRequested"
  | "active"
  | "rejected"
  | "expired"
  | "suspended";

const ALL_DONE = membershipSteps.length;

// Each stage's badge, and which of the membershipSteps it is on.
const stages: Record<
  MembershipStage,
  { status: MembershipStatus; currentStep: number }
> = {
  application: { status: "underReview", currentStep: 0 },
  medical: { status: "medical", currentStep: 1 },
  pathway: { status: "pathway", currentStep: 2 },
  pathway_in_progress: { status: "pathwayInProgress", currentStep: 3 },
  fee: { status: "fee", currentStep: 4 },
  active: { status: "active", currentStep: ALL_DONE },
  rejected: { status: "rejected", currentStep: 0 },
  expired: { status: "expired", currentStep: ALL_DONE },
  suspended: { status: "suspended", currentStep: ALL_DONE },
};

// Stages that end the application; staff can't send documents back on them.
const FINAL = new Set<MembershipStatus>([
  "active",
  "rejected",
  "expired",
  "suspended",
]);

// Where the user stands: the badge, the step they are on, the documents staff
// sent back, and whether the medical certificate is still to upload. Shared
// by the membership page and the home page, so they always agree.
export function getMembershipState(info: MyMembership | null): {
  status: MembershipStatus;
  currentStep: number;
  changes: MembershipDocument[];
  needsMedical: boolean;
} {
  const changes = documentsNeedingChange(info);
  const stage = info?.membership?.stage;

  let current: { status: MembershipStatus; currentStep: number };
  if (!stage) {
    current = { status: "notMember", currentStep: 0 };
  } else if (isMembershipActive(info)) {
    current = { status: "active", currentStep: ALL_DONE };
  } else {
    current = stages[stage] ?? stages.application;
    // Staff sent a document back: the badge says so, the steps stay put.
    if (changes.length > 0 && !FINAL.has(current.status)) {
      current = { ...current, status: "changesRequested" };
    }
  }

  return {
    ...current,
    changes,
    // At the medical stage the member uploads the certificate.
    needsMedical: current.status === "medical" && !info?.documents.medical,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Where the yearly renewal stands: "open" (it may be requested), "pending"
// (requested, the renewal fee is due) or null (not yet, or not a member).
// It opens `windowDays` before valid_until (the business settings'
// membership.renewal_window_days), or any time after it ended.
export function getRenewalState(
  info: MyMembership | null,
  status: MembershipStatus,
  windowDays: number,
): "open" | "pending" | null {
  const membership = info?.membership;
  if (!membership || (status !== "active" && status !== "expired")) {
    return null;
  }
  if (membership.renewal_pending) return "pending";
  if (status === "expired") return "open";
  if (!membership.valid_until) return null;

  const ends = new Date(membership.valid_until).getTime();
  return ends - Date.now() <= windowDays * DAY_MS ? "open" : null;
}

// Whether to point this visitor at the membership page: visitors and
// signed-in users without an active membership.
export async function shouldPromoteMembership(): Promise<boolean> {
  return !isMembershipActive(await getMyMembership());
}
