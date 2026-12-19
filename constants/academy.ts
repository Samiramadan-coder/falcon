// The overview lists the first few topics; the rest belong on the detail page.
export const COURSE_TOPICS_PREVIEW = 4;

export const courseHref = (slug: string) => `/academy/${slug}`;

// Applying for a course: the administrative approval that comes before
// enrolling (POST /courses/{key}/applications).
export const courseEnrollHref = (slug: string) => `/academy/${slug}/enroll`;

// The customer's course applications and enrollments.
export const MY_COURSES_PATH = "/my-courses";

export const applicationHref = (reference: string) =>
  `${MY_COURSES_PATH}/applications/${encodeURIComponent(reference)}`;

export const enrollmentHref = (reference: string) =>
  `${MY_COURSES_PATH}/enrollments/${encodeURIComponent(reference)}`;

// How many other courses "You might also like" shows.
export const RELATED_COURSE_COUNT = 2;

// POST /courses/{key}/applications and /resubmit: notes, max 2000.
export const APPLICATION_NOTES_MAX = 2000;

// The learning side of an enrollment: the hub (modules, practical training,
// certificate), its lessons and module tests, and booking sessions.
export const learnHref = (reference: string) =>
  `${enrollmentHref(reference)}/learn`;

export const lessonHref = (reference: string, lessonId: number) =>
  `${learnHref(reference)}/lessons/${lessonId}`;

export const testHref = (reference: string, testId: number) =>
  `${learnHref(reference)}/tests/${testId}`;

export const practicalHref = (reference: string) =>
  `${learnHref(reference)}/practical`;

// The customer's certificates (personal, signed in), and the public page the
// certificate's QR opens (the API redirects there, in the reader's language).
export const CERTIFICATES_PATH = "/more/certificates";

export const certificateVerifyHref = (code: string) =>
  `/certificates/verify/${encodeURIComponent(code)}`;

// A video lesson saves the furthest position about this often, in seconds.
export const LESSON_SAVE_INTERVAL = 15;

// Sessions can be cancelled this long before the start (academy
// .session_cancel_hours; the API refuses a later one with
// session_cancel_too_late).
export const SESSION_CANCEL_HOURS = 24;
