import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

// The /my-courses tabs; each maps to `Pages.MyCourses.tabs.<tab>`.
// Applications are the approvals before enrolling (GET /me/applications),
// enrollments the courses joined (GET /me/enrollments).
export const myCoursesTabs = ["applications", "enrollments"] as const;

// ?tab=enrollments&page=2. No `tab`, or an unknown value, means
// applications. ?checkout= is a card payment the gateway sent the customer
// back from. Shared by the page (server) and MyCoursesTabs.
export const myCoursesSearchParams = {
  tab: parseAsStringLiteral(myCoursesTabs).withDefault("applications"),
  page: parseAsInteger.withDefault(1),
  checkout: parseAsString,
};

export const loadMyCoursesSearchParams = createLoader(myCoursesSearchParams);

// The tab and page as "?tab=…", or "" for the defaults.
export const myCoursesSearch = createSerializer(myCoursesSearchParams);
