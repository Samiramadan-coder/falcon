import type { Translated } from "@/types/fleet";

// A content page from GET /v1/pages/{slug} (terms, privacy, about...).
export type ContentPage = {
  id: number;
  slug: string;
  title: Translated;
  intro: Translated | null;
  // Plain text; no markdown or HTML so far.
  sections: { key: string; title: Translated; body: Translated }[];
  // Always null so far; tighten this once the API sends real values.
  items: unknown;
  is_published: boolean;
  // "YYYY-MM-DD", shown as the page's "last updated" date.
  last_updated_on: string | null;
  updated_at: string;
};

export type ContentPageResponse = {
  success: boolean;
  message: string;
  data: { page: ContentPage };
};
