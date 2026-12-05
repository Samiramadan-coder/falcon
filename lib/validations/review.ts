import { z } from "zod";
import type { T } from "@/types/common";

// The API's limits (POST /v1/bookings/{reference}/review).
export const REVIEW_COMMENT_MAX = 2000;

export const reviewSchema = (t: T) =>
  z.object({
    // 0 until a star is picked.
    rating: z
      .number()
      .int()
      .min(1, t("Pages.MyBookings.review.validation.rating"))
      .max(5),
    comment: z
      .string()
      .trim()
      .max(
        REVIEW_COMMENT_MAX,
        t("Pages.MyBookings.review.validation.comment", {
          max: REVIEW_COMMENT_MAX,
        }),
      ),
  });

export type ReviewValues = z.infer<ReturnType<typeof reviewSchema>>;
