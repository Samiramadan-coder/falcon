import type { Locale } from "@/i18n/routing";
import type { AircraftCategory, Money, Translated } from "@/types/fleet";

// "training" teaches one aircraft; "membership_pathway" courses lead to a
// membership and always set `pathway`.
export type CourseKind = "training" | "membership_pathway";

export type CoursePathway =
  "full_course" | "long_conversion" | "short_conversion" | (string & {});

export type CourseModule = {
  id: number;
  type: "theory" | "practical";
  title: Translated;
};

// A course from GET /v1/courses.
export type Course = {
  id: number;
  // The URL slug, e.g. "lsa-pilot".
  slug: string;
  kind: CourseKind;
  pathway: CoursePathway | null;
  aircraft_category: AircraftCategory;
  name: Translated;
  description: Translated;
  duration_weeks: number;
  theory_hours: number;
  practical_hours: number;
  total_hours: number;
  price: Money;
  installments_allowed: boolean;
  max_installments: number;
  medical_required: boolean;
  modules: CourseModule[];
  // Most courses have none yet.
  images: {
    id: number;
    url: string;
    caption: Record<Locale, string | null>;
    sort_order: number;
  }[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type CourseListResponse = {
  success: boolean;
  message: string;
  data: { courses: Course[] };
};

// A course from GET /v1/courses/{key}, where key is the id or the slug. Same
// shape as a list item.
export type CourseResponse = {
  success: boolean;
  message: string;
  data: { course: Course };
};
