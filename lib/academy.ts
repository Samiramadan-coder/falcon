import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type {
  Course,
  CourseListResponse,
  CourseResponse,
} from "@/types/academy";

// Every course, in the API's sort_order. Cached per request, so the hero
// stats and the course list share a single call.
export const getCourses = cache(async (): Promise<Course[]> => {
  const { data } = await api.get<CourseListResponse>("/v1/courses");
  return data.courses;
});

// One course by slug (the API also takes the id). Cached per request, so
// generateMetadata and the page share a single call. Unknown slugs 404
// (not-found.tsx).
export const getCourse = cache(async (slug: string): Promise<Course> => {
  try {
    const { data } = await api.get<CourseResponse>(
      `/v1/courses/${encodeURIComponent(slug)}`,
    );
    return data.course;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});
