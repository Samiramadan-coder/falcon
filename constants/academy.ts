import lightSport from "@/public/images/fleet-lsa.png";
import gyro from "@/public/images/fleet-gyro.png";
import paramotor from "@/public/images/fleet-paramotor.png";
import drone from "@/public/images/course-drone.png";

// Still used by the home page; the academy page reads GET /v1/courses.
// Each key maps to `Pages.Academy.courses.<key>`; `id` is the URL slug.
export const courses = [
  {
    id: "lsa-pilot",
    key: "lsaPilot",
    image: lightSport,
    theoryHours: 15,
    practicalHours: 30,
    durationWeeks: 8,
    totalHours: 45,
    priceAed: 42000,
  },
  {
    id: "gyrocopter",
    key: "gyrocopter",
    image: gyro,
    theoryHours: 10,
    practicalHours: 22,
    durationWeeks: 6,
    totalHours: 32,
    priceAed: 42000,
  },
  {
    id: "paramotor",
    key: "paramotor",
    image: paramotor,
    theoryHours: 6,
    practicalHours: 18,
    durationWeeks: 4,
    totalHours: 24,
    priceAed: 42000,
  },
  {
    id: "drone",
    key: "drone",
    image: drone,
    theoryHours: 8,
    practicalHours: 10,
    durationWeeks: 3,
    totalHours: 18,
    priceAed: 6500,
  },
  {
    id: "full-course",
    key: "fullCourse",
    image: lightSport,
    theoryHours: 15,
    practicalHours: 30,
    durationWeeks: 10,
    totalHours: 45,
    priceAed: 42050,
  },
  {
    id: "long-conversion",
    key: "longConversion",
    image: lightSport,
    theoryHours: 8,
    practicalHours: 20,
    durationWeeks: 6,
    totalHours: 28,
    priceAed: 15175,
  },
  {
    id: "short-conversion",
    key: "shortConversion",
    image: lightSport,
    theoryHours: 4,
    practicalHours: 10,
    durationWeeks: 3,
    totalHours: 14,
    priceAed: 7475,
  },
] as const;

export type Course = (typeof courses)[number];

// The overview lists the first few topics; the rest belong on the detail page.
export const COURSE_TOPICS_PREVIEW = 4;

// TODO: the course detail pages are not built yet.
export const courseHref = (id: string) => `/academy/${id}`;
