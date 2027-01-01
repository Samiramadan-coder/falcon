import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { publicCache } from "@/lib/api/public-cache";
import { getAuthToken } from "@/lib/api/auth-token";
import { ApiError, NotFoundError } from "@/lib/api/errors";
import {
  applicationHref,
  enrollmentHref,
  learnHref,
} from "@/constants/academy";
import type {
  AcademyPayChoice,
  ApplicationResponse,
  ApplicationsResponse,
  Course,
  CourseApplication,
  CourseListResponse,
  CourseResponse,
  EnrollmentResponse,
  EnrollmentsResponse,
  InstallmentPayMethod,
  InstantPayMethod,
} from "@/types/academy";
import { getBusinessSettings } from "@/lib/business-settings";
import type { MyMembership } from "@/types/membership";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { getFeatures } from "@/lib/site-config";
import type {
  DocumentKind,
  DocumentSlot,
} from "@/components/academy/document-uploads";

// Every course, in the API's sort_order. Cached per request, so the hero
// stats and the course list share a single call.
export const getCourses = cache(async (): Promise<Course[]> => {
  const { data } = await api.get<CourseListResponse>(
    "/v1/courses",
    publicCache,
  );
  return data.courses;
});

// One course by slug (the API also takes the id). Cached per request, so
// generateMetadata and the page share a single call. Unknown slugs 404
// (not-found.tsx).
export const getCourse = cache(async (slug: string): Promise<Course> => {
  try {
    const { data } = await api.get<CourseResponse>(
      `/v1/courses/${encodeURIComponent(slug)}`,
    );
    return data.course;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});

export const MY_COURSES_PER_PAGE = 20;

// One page of the signed-in customer's course applications, newest first
// (GET /me/applications).
export async function getMyApplications(
  page = 1,
  { skipAuthRedirect = false } = {},
): Promise<Pick<ApplicationsResponse, "data" | "meta">> {
  const { data, meta } = await api.get<ApplicationsResponse>(
    "/v1/me/applications",
    {
      query: { page: Math.max(1, page), per_page: MY_COURSES_PER_PAGE },
      skipAuthRedirect,
    },
  );
  return { data, meta };
}

// One page of their enrollments, newest first, each with its installments
// (GET /me/enrollments).
export async function getMyEnrollments(
  page = 1,
): Promise<Pick<EnrollmentsResponse, "data" | "meta">> {
  const { data, meta } = await api.get<EnrollmentsResponse>(
    "/v1/me/enrollments",
    { query: { page: Math.max(1, page), per_page: MY_COURSES_PER_PAGE } },
  );
  return { data, meta };
}

// The customer's application for a course, if any: the API keeps one per
// customer and course (a rejected one is resubmitted, not replaced).
export async function findMyApplicationFor(
  courseId: number,
  options?: { skipAuthRedirect?: boolean },
): Promise<CourseApplication | null> {
  // A customer applies to a handful of courses, so this is one page in
  // practice.
  for (let page = 1; ; page++) {
    const { data, meta } = await getMyApplications(page, options);
    const found = data.find((item) => item.course.id === courseId);
    if (found) return found;
    if (page >= meta.last_page) return null;
  }
}

// Where the visitor already stands with a course, for its public page: the
// page to go on from instead of applying again, and which label it takes
// (Pages.Academy.detail.mine). null for a guest, an expired session, a failed
// request or someone who never applied; it never sends anyone to sign in.
export async function getVisitorCourseStep(courseId: number): Promise<{
  href: string;
  label: "learn" | "payEnrollment" | "enroll" | "application";
} | null> {
  if (!(await getAuthToken())) return null;

  let application: CourseApplication | null;
  try {
    application = await findMyApplicationFor(courseId, {
      skipAuthRedirect: true,
    });
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
  if (!application) return null;

  const { enrollment } = application;
  if (enrollment && ["active", "completed"].includes(enrollment.status)) {
    return { href: learnHref(enrollment.reference), label: "learn" };
  }
  if (enrollment?.status === "pending_payment") {
    return {
      href: enrollmentHref(enrollment.reference),
      label: "payEnrollment",
    };
  }
  const { canEnroll, medicalDue } = applicationNextStep(application);
  return {
    href: applicationHref(application.reference),
    label: canEnroll && !medicalDue ? "enroll" : "application",
  };
}

// One of their applications by reference, e.g. "EFA-AP-00001". Someone
// else's or an unknown one 404s. Cached per request, so the layout,
// generateMetadata and the page share a single call.
export const getMyApplication = cache(async (reference: string) => {
  try {
    const { data } = await api.get<ApplicationResponse>(
      `/v1/me/applications/${encodeURIComponent(reference)}`,
    );
    return data.application;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});

// One of their enrollments by reference, e.g. "EFA-EN-00001".
export const getMyEnrollment = cache(async (reference: string) => {
  try {
    const { data } = await api.get<EnrollmentResponse>(
      `/v1/me/enrollments/${encodeURIComponent(reference)}`,
    );
    return data.enrollment;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});

// The documents a course application attaches, with what's on file: the ID
// only. The medical certificate is a separate step after the preliminary
// approval (BUSINESS_RULES 3.3), never asked for here. The API attaches a
// document pending review or approved, and not expired.
export function documentSlots(
  documents: MyMembership["documents"] | null,
): DocumentSlot[] {
  // Today on the club's clock, as YYYY-MM-DD.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
  }).format(new Date());
  const kinds: DocumentKind[] = ["personal"];

  return kinds.map((kind) => {
    const document = documents?.[kind] ?? null;
    return {
      kind,
      current: document && {
        status: document.status,
        number: document.number,
        expires_on: document.expires_on,
        usable:
          ["pending", "approved"].includes(document.status) &&
          (!document.expires_on || document.expires_on >= today),
      },
    };
  });
}

// What an approved application is ready for: enrolling (again, after a
// cancelled enrollment), and whether the medical certificate must be approved
// first (step 2 of a flight course).
export function applicationNextStep({
  status,
  enrollment,
  medical,
}: CourseApplication) {
  const canEnroll =
    status === "approved" &&
    (!enrollment || enrollment.status === "cancelled");
  return {
    canEnroll,
    medicalDue:
      canEnroll && medical.required && medical.status !== "approved",
  };
}

// How a customer can pay academy fees, as switched on: the wallet and a
// card pay at once (`online`: the approval fee); the desk waits for staff
// (`all`: applying). A bank transfer is for course installments only
// (`enroll` for the first, `installment` for the rest), when the dashboard
// turns it on (payments.bank_transfer_enabled); `bank` is the account to show.
export async function academyPayMethods() {
  const [{ isFeatureOn }, { payments }] = await Promise.all([
    getFeatures(),
    getBusinessSettings(),
  ]);
  const online: InstantPayMethod[] = [
    ...(isFeatureOn("wallet") ? (["wallet"] as const) : []),
    ...(isFeatureOn("cardPayments") ? (["online"] as const) : []),
  ];
  const bank = payments.bank_transfer_enabled ? payments : null;
  const transfer = bank ? (["bank_transfer"] as const) : [];
  return {
    online,
    all: [...online, "pay_at_desk"] as AcademyPayChoice[],
    enroll: [...online, ...transfer, "pay_at_desk"] as AcademyPayChoice[],
    installment: [...online, ...transfer] as InstallmentPayMethod[],
    bank,
  };
}

// The "pay at the desk, or now …" line names only the ways the page offers:
// the `methods` select of the payDesk messages.
export function payNowChoices(methods: readonly AcademyPayChoice[]) {
  const wallet = methods.includes("wallet");
  const card = methods.includes("online");
  return wallet && card ? "walletCard" : wallet ? "wallet" : card ? "card" : "none";
}
