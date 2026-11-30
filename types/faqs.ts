import type { Translated } from "@/types/fleet";

// The sections GET /v1/faqs serves questions for.
export type FaqCategory =
  | "general"
  | "membership"
  | "trial_flights"
  | "business";

// One question from GET /v1/faqs?category=… The text may come already in the
// request's language or as both translations; lib/faqs.ts accepts either.
export type ApiFaq = {
  id: number | string;
  category?: FaqCategory;
  question: string | Translated;
  answer: string | Translated;
  sort_order?: number;
};

export type FaqListResponse = {
  success: boolean;
  data: { faqs: ApiFaq[] } | ApiFaq[];
};

// A question ready to show.
export type Faq = {
  id: string;
  question: string;
  answer: string;
};
