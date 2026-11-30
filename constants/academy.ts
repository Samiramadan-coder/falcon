// The overview lists the first few topics; the rest belong on the detail page.
export const COURSE_TOPICS_PREVIEW = 4;

export const courseHref = (slug: string) => `/academy/${slug}`;

// TODO(EFA-50): the enrolment page is not built yet, so nothing links here;
// the course page offers "Contact us to apply" instead (EFA-120).
export const courseEnrollHref = (slug: string) => `/academy/${slug}/enroll`;

// How many other courses "You might also like" shows.
export const RELATED_COURSE_COUNT = 2;
