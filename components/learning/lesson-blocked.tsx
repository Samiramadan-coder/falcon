import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { formatDate } from "@/lib/time";
import { formatMoney } from "@/lib/money";
import { ActionPanel, TextLink } from "@/components/reusable/detail/detail-card";

// Why a lesson can't be opened (GET /lessons/{id} answers 422): earlier
// lessons or tests first, an installment overdue (data.number, due_on,
// total), or an enrollment that isn't active (data.status). The API's own
// message covers any other reason.
export default async function LessonBlocked({
  code,
  data,
  message,
  enrollmentHref,
  hubHref,
}: {
  code?: string;
  data?: unknown;
  message: string;
  enrollmentHref: string;
  hubHref: string;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Learning.lesson.blocked"),
    getFormatter(),
    getLocale(),
  ]);
  const detail = (data ?? {}) as {
    number?: number;
    due_on?: string;
    total?: { amount: number; currency: string };
  };

  const overdue = code === "installment_overdue";
  const inactive = code === "enrollment_not_active";
  const locked = code === "lesson_locked";

  return (
    <ActionPanel tone={locked ? "info" : "danger"}>
      <p className="font-semibold">
        {overdue
          ? t("overdueTitle")
          : inactive
            ? t("inactiveTitle")
            : locked
              ? t("lockedTitle")
              : t("title")}
      </p>
      <p className="text-[14px]">
        {overdue && detail.number && detail.due_on && detail.total
          ? t("overdueBody", {
              number: detail.number,
              date: formatDate(format, detail.due_on),
              amount: formatMoney(detail.total.amount, detail.total.currency, locale),
            })
          : locked
            ? t("lockedBody")
            : message}
      </p>
      <TextLink href={overdue || inactive ? enrollmentHref : hubHref}>
        {overdue || inactive ? t("pay") : t("backToCourse")}
      </TextLink>
    </ActionPanel>
  );
}
