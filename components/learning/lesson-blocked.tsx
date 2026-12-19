import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import { ActionPanel } from "@/components/my-courses/detail-card";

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
              date: format.dateTime(new Date(`${detail.due_on}T00:00:00`), {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              amount: formatMoney(detail.total.amount, detail.total.currency, locale),
            })
          : locked
            ? t("lockedBody")
            : message}
      </p>
      <Link
        href={overdue || inactive ? enrollmentHref : hubHref}
        className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {overdue || inactive ? t("pay") : t("backToCourse")}
      </Link>
    </ActionPanel>
  );
}
