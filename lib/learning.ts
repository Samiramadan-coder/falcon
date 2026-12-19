import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { ApiError, NotFoundError } from "@/lib/api/errors";
import type {
  AttemptsResponse,
  CertificatesResponse,
  InstructorsResponse,
  LearningResponse,
  Lesson,
  LessonResponse,
  PublicCertificate,
  PublicCertificateResponse,
  SessionsResponse,
} from "@/types/learning";

const base = (reference: string) =>
  `/v1/me/enrollments/${encodeURIComponent(reference)}`;

// The code and details of an API error, for pages that show the reason
// instead of failing (e.g. an overdue installment).
function reason(error: ApiError) {
  const body = error.body as
    | { code?: unknown; data?: unknown }
    | null
    | undefined;
  return {
    code: typeof body?.code === "string" ? body.code : undefined,
    data: body?.data,
    message: error.message,
  };
}

// The learning hub of one of their enrollments. Someone else's or an unknown
// one 404s. Cached per request, so the layout, generateMetadata and the page
// share a single call.
export const getLearning = cache(async (reference: string) => {
  try {
    const { data } = await api.get<LearningResponse>(
      `${base(reference)}/learning`,
    );
    return data.learning;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});

export type LessonResult =
  | { ok: true; lesson: Lesson }
  | { ok: false; code?: string; data?: unknown; message: string };

// A lesson, or why it can't be opened: lesson_locked, installment_overdue
// (data.number, due_on, total) or enrollment_not_active (data.status). A
// lesson that isn't theirs 404s.
export async function getLesson(
  reference: string,
  lessonId: number,
): Promise<LessonResult> {
  try {
    const { data } = await api.get<LessonResponse>(
      `${base(reference)}/lessons/${lessonId}`,
    );
    return { ok: true, lesson: data.lesson };
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    if (error instanceof ApiError && error.status === 422) {
      return { ok: false, ...reason(error) };
    }
    throw error;
  }
}

// A module test's attempts, oldest first, each with its review once
// submitted.
export async function getTestAttempts(reference: string, testId: number) {
  try {
    const { data } = await api.get<AttemptsResponse>(
      `${base(reference)}/tests/${testId}/attempts`,
    );
    return data.attempts;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

// Their practical sessions and checkrides, oldest first.
export async function getSessions(reference: string) {
  const { data } = await api.get<SessionsResponse>(
    `${base(reference)}/sessions`,
  );
  return data.sessions;
}

// Who can teach the course and what they can fly in person.
export async function getInstructors(reference: string) {
  const { data } = await api.get<InstructorsResponse>(
    `${base(reference)}/instructors`,
  );
  return data;
}

export const CERTIFICATES_PER_PAGE = 20;

// One page of their certificates, newest first.
export async function getMyCertificates(page = 1) {
  const { data, meta } = await api.get<CertificatesResponse>(
    "/v1/me/certificates",
    { query: { page: Math.max(1, page), per_page: CERTIFICATES_PER_PAGE } },
  );
  return { data, meta };
}

export type VerifyResult =
  | { status: "found"; certificate: PublicCertificate }
  | { status: "not_found" }
  | { status: "rate_limited" };

// The public check a certificate's QR opens (no sign-in, 30 a minute). The
// code isn't case sensitive. Other failures show error.tsx.
export async function verifyCertificate(code: string): Promise<VerifyResult> {
  try {
    const { data } = await api.get<PublicCertificateResponse>(
      `/v1/certificates/verify/${encodeURIComponent(code)}`,
      { auth: false },
    );
    return { status: "found", certificate: data.certificate };
  } catch (error) {
    if (error instanceof NotFoundError) return { status: "not_found" };
    if (error instanceof ApiError && error.status === 429) {
      return { status: "rate_limited" };
    }
    throw error;
  }
}
