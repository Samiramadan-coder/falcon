import type { Translated } from "@/types/fleet";
import type { AircraftCategory } from "@/types/fleet";
import type { CourseSummary } from "@/types/academy";

// The learning side of an enrollment (spec: Customer / Academy / Learning).

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type LessonStatus = "open" | "locked" | "completed";

export type HubLesson = {
  id: number;
  type: "video" | "reading" | (string & {});
  title: Translated;
  duration_minutes: number;
  status: LessonStatus | (string & {});
  position_seconds: number;
  completed_at: string | null;
};

export type TestStatus =
  | "locked"
  | "open"
  | "in_progress"
  | "passed"
  | "retake_wait"
  | "attempts_exhausted"
  | (string & {});

export type HubTest = {
  id: number;
  title: Translated;
  // null: no time limit.
  time_limit_minutes: number | null;
  questions_count: number;
  pass_percent: number;
  status: TestStatus;
  best_score_percent: number | null;
  attempts_used: number;
  // null: no limit.
  attempts_left: number | null;
  retake_available_at: string | null;
  open_attempt_id: number | null;
};

export type HubModule = {
  id: number;
  title: Translated;
  status: LessonStatus | (string & {});
  lessons: HubLesson[];
  test: HubTest | null;
};

export type CheckrideStatus =
  | "locked"
  | "available"
  | "booked"
  | "needs_more_training"
  | "passed"
  | (string & {});

export type CertificateMissing =
  | "lessons"
  | "tests"
  | "practical_hours"
  | "checkride"
  | "installments"
  | (string & {});

export type SessionKind = "practical" | "checkride";
export type SessionMode = "in_person" | "online";

// GET /me/enrollments/{reference}/learning, and the `learning` the progress
// and submit calls send back. One calculation for the app, the site and the
// admin: the page only shows it.
export type LearningHub = {
  // The enrollment's reference.
  enrollment: string;
  status: string;
  course: {
    id: number;
    slug: string;
    name: Translated;
    aircraft_category: AircraftCategory;
  };
  blocked: boolean;
  blocked_reason:
    | "installment_overdue"
    | "enrollment_not_active"
    | (string & {})
    | null;
  progress_percent: number;
  theory: {
    lessons_total: number;
    lessons_completed: number;
    tests_total: number;
    tests_passed: number;
    complete: boolean;
  };
  modules: HubModule[];
  practical: {
    unlocked: boolean;
    required_hours: number;
    completed_hours: number;
    remaining_hours: number;
    sessions_completed: number;
    can_book: boolean;
    // After a needs_more_training checkride: practical sessions can be
    // booked again even with the hours done.
    more_training: boolean;
    topics: { id: number; title: Translated }[];
    // Length of one session, in hours.
    session_hours: number;
  };
  checkride: {
    status: CheckrideStatus;
    can_book: boolean;
    result: string | null;
  };
  upcoming_sessions: TrainingSession[];
  certificate: {
    status: "not_issued" | "valid" | "revoked" | (string & {});
    number: string | null;
    missing: CertificateMissing[];
  };
};

export type Lesson = {
  id: number;
  module_id: number;
  type: "video" | "reading" | (string & {});
  title: Translated;
  duration_minutes: number;
  status: LessonStatus | (string & {});
  // A reading lesson's text.
  body: Translated | string | null;
  // A video lesson: a signed link, usable without a token until expires_at.
  video: { url: string; expires_at: string } | null;
  position_seconds: number | null;
  completed: boolean;
};

export type LessonProgress = {
  lesson_id: number;
  position_seconds: number;
  completed: boolean;
  completed_at: string | null;
};

export type TestQuestion = {
  id: number;
  text: Translated;
  hint: Translated | null;
  // Index 0.. is what an answer sends back.
  options: Translated[];
};

export type TestReview = {
  question_id: number;
  text: Translated;
  options: Translated[];
  chosen_option: number | null;
  correct_option: number;
  correct: boolean;
  hint: Translated | null;
};

export type AttemptStatus = "in_progress" | "passed" | "failed" | "voided";

export type TestAttempt = {
  id: number;
  test_id: number;
  status: AttemptStatus | (string & {});
  started_at: string;
  // The time limit, else null.
  expires_at: string | null;
  submitted_at: string | null;
  total_count: number;
  // Only while it runs.
  questions?: TestQuestion[];
  // Only once submitted.
  correct_count?: number;
  incorrect_count?: number;
  score_percent?: number;
  passed?: boolean;
  time_taken_seconds?: number;
  review?: TestReview[];
};

export type SessionStatus =
  | "booked"
  | "completed"
  | "no_show"
  | "cancelled"
  | (string & {});

export type TrainingSession = {
  id: number;
  // e.g. "TS-12".
  reference: string;
  enrollment: string;
  course: CourseSummary | Record<string, unknown>;
  kind: SessionKind;
  mode: SessionMode;
  status: SessionStatus;
  // UAE time.
  starts_at: string;
  ends_at: string;
  instructor: { id: number; name: string };
  aircraft: { id: number; slug: string; name: Translated } | null;
  // Online sessions, from join_available_at until the end.
  join_url: string | null;
  join_available_at: string | null;
  hours_credited: number | null;
  // Checkride: passed or needs_more_training.
  result: "passed" | "needs_more_training" | (string & {}) | null;
  instructor_notes: string | null;
  signed_off_at: string | null;
  cancelled_at: string | null;
  cancelled_by: "customer" | "staff" | null;
  cancel_reason: string | null;
};

export type Instructor = {
  id: number;
  name: string;
  categories?: string[];
};

export type SessionAircraft = {
  id: number;
  slug: string;
  name: Translated;
  category: AircraftCategory;
};

export type SlotStatus =
  | "available"
  | "past"
  | "outside_hours"
  | "taken"
  | "no_instructor"
  | (string & {});

export type SessionSlot = {
  // HH:mm.
  time: string;
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  // Instructors free at that time.
  instructor_ids: number[];
};

export type SessionAvailability = {
  date: string;
  kind: SessionKind;
  mode: SessionMode;
  hours: number;
  closed_reason: string | null;
  open_time: string | null;
  close_time: string | null;
  slots: SessionSlot[];
};

// GET /me/certificates.
export type Certificate = {
  // e.g. "EFA-CERT-2030-0001".
  number: string;
  verification_code: string;
  status: "valid" | "revoked" | (string & {});
  holder_name: string;
  course: { id: number; name: Translated };
  practical_hours: number;
  issued_on: string;
  issued_at: string;
  revoked_at: string | null;
};

// GET /certificates/verify/{code}: nothing else about the holder.
export type PublicCertificate = {
  number: string;
  status: "valid" | "revoked" | (string & {});
  holder_name: string;
  course: Translated;
  issued_on: string;
};

export type LearningResponse = Envelope<{ learning: LearningHub }>;
export type LessonResponse = Envelope<{ lesson: Lesson }>;
export type LessonProgressResponse = Envelope<{
  progress: LessonProgress;
  learning: LearningHub;
}>;
export type AttemptResponse = Envelope<{ attempt: TestAttempt }>;
export type SubmitResponse = Envelope<{
  attempt: TestAttempt;
  learning: LearningHub;
}>;
export type AttemptsResponse = Envelope<{ attempts: TestAttempt[] }>;
export type InstructorsResponse = Envelope<{
  instructors: Instructor[];
  aircraft: SessionAircraft[];
}>;
export type AvailabilityResponse = Envelope<{
  availability: SessionAvailability;
}>;
export type SessionResponse = Envelope<{ session: TrainingSession }>;
export type SessionsResponse = Envelope<{ sessions: TrainingSession[] }>;
export type CertificatesResponse = Envelope<Certificate[]> & {
  meta: PageMeta;
};
export type PublicCertificateResponse = Envelope<{
  certificate: PublicCertificate;
}>;
