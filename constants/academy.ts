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
