import "server-only";

import { api } from "@/lib/api/client";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Translated } from "@/types/fleet";
import type { ApiFaq, Faq, FaqCategory, FaqListResponse } from "@/types/faqs";

const localize = (
  value: string | Translated | null | undefined,
  locale: Locale,
) =>
  (typeof value === "string"
    ? value
    : (value?.[locale] ?? value?.en ?? "")
  ).trim();

// The questions for one section of the site, in the dashboard's order and
// the visitor's language. Public, so it skips the auth cookie. An outage
// leaves the section empty rather than breaking the page around it.
export async function getFaqs(category: FaqCategory): Promise<Faq[]> {
  const locale = (await getLocale()) as Locale;

  let faqs: ApiFaq[];
  try {
    const { data } = await api.get<FaqListResponse>("/v1/faqs", {
      query: { category },
      auth: false,
      locale,
      next: { revalidate: 300, tags: [`faqs:${category}`] },
    });
    faqs = Array.isArray(data) ? data : (data?.faqs ?? []);
  } catch (error) {
    console.error(`[faqs] could not load "${category}"`, error);
    return [];
  }

  return faqs
    .filter((faq) => !faq.category || faq.category === category)
    .toSorted((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .flatMap((faq) => {
      const question = localize(faq.question, locale);
      const answer = localize(faq.answer, locale);
      return question && answer
        ? [{ id: String(faq.id), question, answer }]
        : [];
    });
}
