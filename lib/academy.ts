import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import type { CourseListResponse } from "@/types/academy";

// Every course, in the API's sort_order. Cached per request, so the hero
// stats and the course list share a single call.
export const getCourses = cache(async () => {
  const { data } = await api.get<CourseListResponse>("/v1/courses");
  return data.courses;
});
