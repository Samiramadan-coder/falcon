"use client";

import { Check, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { TestReview } from "@/types/learning";

// Each question of a marked attempt: what was chosen, what was right, and
// the hint.
export default function TestReviewList({ review }: { review: TestReview[] }) {
  const t = useTranslations("Pages.Learning.test.review");
  const locale = useLocale() as Locale;

  return (
    <ol className="flex flex-col gap-4">
      {review.map((item, index) => (
        <li
          key={item.question_id}
          className={cn(
            "flex flex-col gap-3 rounded-xl border p-4",
            item.correct
              ? "border-emerald-400/30 bg-emerald-400/6"
              : "border-destructive/30 bg-destructive/6",
          )}
        >
          <p className="flex items-start gap-2 text-[15px] font-semibold">
            <span className="mt-0.5 shrink-0" aria-hidden="true">
              {item.correct ? (
                <Check className="size-4 text-emerald-400" />
              ) : (
                <X className="size-4 text-destructive" />
              )}
            </span>
            <span>
              <span dir="ltr">{index + 1}.</span> {item.text[locale]}
            </span>
            <span className="sr-only">
              {item.correct ? t("correct") : t("incorrect")}
            </span>
          </p>
          <ul className="flex flex-col gap-1.5 text-[14px]">
            {item.options.map((option, optionIndex) => {
              const chosen = item.chosen_option === optionIndex;
              const right = item.correct_option === optionIndex;
              return (
                <li
                  key={optionIndex}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-3 py-2",
                    right
                      ? "bg-emerald-400/12"
                      : chosen
                        ? "bg-destructive/12"
                        : "bg-background/40",
                  )}
                >
                  <span>{option[locale]}</span>
                  <span className="shrink-0 text-[12px] font-semibold">
                    {right && t("rightAnswer")}
                    {chosen && !right && t("yourAnswer")}
                    {chosen && right && ` · ${t("yourAnswer")}`}
                  </span>
                </li>
              );
            })}
          </ul>
          {item.chosen_option === null && (
            <p className="text-[13px] text-foreground-2">{t("unanswered")}</p>
          )}
          {item.hint && (
            <p className="text-[13px] text-foreground-2">
              <span className="font-semibold">{t("hint")}</span>{" "}
              {item.hint[locale]}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
