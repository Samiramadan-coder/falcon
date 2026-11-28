// The overview lists the first few topics; the rest belong on the detail page.
export const COURSE_TOPICS_PREVIEW = 4;

export const courseHref = (slug: string) => `/academy/${slug}`;

// TODO: the enrollment flow is not built yet, so this link 404s for now.
export const courseEnrollHref = (slug: string) => `/academy/${slug}/enroll`;

// How many other courses "You might also like" shows.
export const RELATED_COURSE_COUNT = 2;
