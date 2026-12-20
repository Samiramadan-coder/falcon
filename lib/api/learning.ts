"use server";

import { refresh } from "next/cache";
import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  AttemptResponse,
  AvailabilityResponse,
  LessonProgress,
  LessonProgressResponse,
  SessionAvailability,
  SessionKind,
  SessionMode,
  SessionResponse,
  SubmitResponse,
  TestAttempt,
  TrainingSession,
} from "@/types/learning";

const base = (reference: string) =>
  `/v1/me/enrollments/${encodeURIComponent(reference)}`;

// Saves where the video got to, and finishes the lesson with
// completed: true (POST /lessons/{id}/progress). A video only finishes after
// 90% of it was watched (the furthest position saved or sent): refused with
// lesson_not_watched (data.watched_seconds, data.required_seconds). Only a
// finished lesson refreshes the page: the hub it opens next has changed.
export async function saveLessonProgress(
  reference: string,
  lessonId: number,
  values: { positionSeconds?: number; completed?: boolean },
): Promise<ActionResult<LessonProgress>> {
  return runAction(async () => {
    const { data } = await api.post<LessonProgressResponse>(
      `${base(reference)}/lessons/${lessonId}/progress`,
      {
        ...(values.positionSeconds !== undefined && {
          position_seconds: Math.min(
            86_400,
            Math.max(0, Math.floor(values.positionSeconds)),
          ),
        }),
        ...(values.completed && { completed: true }),
      },
    );
    if (values.completed) refresh();
    return data.progress;
  });
}

// Starts a module test, or gives back the attempt still running (POST
// /tests/{id}/attempts). Refused with test_locked, test_already_passed,
// test_attempts_exhausted, test_retake_wait (data.retake_available_at),
// installment_overdue, …
// `secondsLeft` is worked out here rather than in the browser, whose clock may
// be wrong; null with no time limit.
export async function startTest(
  reference: string,
  testId: number,
): Promise<
  ActionResult<{ attempt: TestAttempt; secondsLeft: number | null }>
> {
  return runAction(async () => {
    const { data } = await api.post<AttemptResponse>(
      `${base(reference)}/tests/${testId}/attempts`,
    );
    const { attempt } = data;
    return {
      attempt,
      secondsLeft: attempt.expires_at
        ? Math.ceil((Date.parse(attempt.expires_at) - Date.now()) / 1000)
        : null,
    };
  });
}

// Marks the answers (POST /tests/{id}/attempts/{attempt}/submit): one
// {question_id, option} per question answered; the rest count as wrong. Past
// the time limit plus a minute it is attempt_expired.
export async function submitTest(
  reference: string,
  testId: number,
  attemptId: number,
  answers: { questionId: number; option: number }[],
): Promise<ActionResult<TestAttempt>> {
  return runAction(async () => {
    const { data } = await api.post<SubmitResponse>(
      `${base(reference)}/tests/${testId}/attempts/${attemptId}/submit`,
      {
        answers: answers.map((answer) => ({
          question_id: answer.questionId,
          option: answer.option,
        })),
      },
    );
    refresh();
    return data.attempt;
  });
}

// One day's session start times (GET /session-slots). In person the
// aircraft must be free too.
export async function getSessionSlots(
  reference: string,
  query: {
    date: string;
    kind: SessionKind;
    mode: SessionMode;
    aircraftId?: number;
  },
): Promise<ActionResult<SessionAvailability>> {
  return runAction(async () => {
    const { data } = await api.get<AvailabilityResponse>(
      `${base(reference)}/session-slots`,
      {
        query: {
          date: query.date,
          kind: query.kind,
          mode: query.mode,
          aircraft_id: query.aircraftId,
        },
      },
    );
    return data.availability;
  });
}

// Books a practical session, or the checkride (POST /sessions). One booked
// session at a time. Refused with slot_unavailable (data.reason),
// instructor_not_available, session_already_booked, theory_not_complete,
// practical_hours_incomplete, aircraft_required, …
export async function bookSession(
  reference: string,
  values: {
    kind: SessionKind;
    mode: SessionMode;
    date: string;
    time: string;
    instructorId: number;
    aircraftId?: number;
  },
): Promise<ActionResult<TrainingSession>> {
  return runAction(async () => {
    const { data } = await api.post<SessionResponse>(
      `${base(reference)}/sessions`,
      {
        kind: values.kind,
        mode: values.mode,
        date: values.date,
        time: values.time,
        pilot_id: values.instructorId,
        ...(values.mode === "in_person" &&
          values.aircraftId !== undefined && {
            aircraft_id: values.aircraftId,
          }),
      },
    );
    refresh();
    return data.session;
  });
}

// Cancels a booked session (POST /sessions/{id}/cancel), at least 24 hours
// before it starts: session_cancel_too_late (data.hours) otherwise.
export async function cancelSession(
  reference: string,
  sessionId: number,
): Promise<ActionResult<TrainingSession>> {
  return runAction(async () => {
    const { data } = await api.post<SessionResponse>(
      `${base(reference)}/sessions/${sessionId}/cancel`,
    );
    refresh();
    return data.session;
  });
}
