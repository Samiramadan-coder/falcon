import { useTranslations } from "next-intl";
import type { HubTest } from "@/types/learning";
import { DetailRows } from "@/components/reusable/detail/detail-card";

// A module test's rules and where the trainee stands, on the hub and on the
// test's own page. `retakeAt` is when it opens again, already formatted.
export default function TestFacts({
  test,
  retakeAt,
}: {
  test: HubTest;
  retakeAt?: string | null;
}) {
  const t = useTranslations("Pages.Learning.test");
  const percent = (value: number) => <span dir="ltr">{value}%</span>;

  return (
    <DetailRows
      rows={[
        [t("questions"), String(test.questions_count)],
        [t("passMark"), percent(test.pass_percent)],
        [
          t("timeLimit"),
          test.time_limit_minutes
            ? t("minutes", { count: test.time_limit_minutes })
            : t("noLimit"),
        ],
        [
          t("bestScore"),
          test.best_score_percent !== null
            ? percent(test.best_score_percent)
            : null,
        ],
        [
          t("attempts"),
          test.attempts_left === null
            ? t("unlimited")
            : t("attemptsLeft", { count: test.attempts_left }),
        ],
        [t("retakeAt"), retakeAt],
      ]}
    />
  );
}
