import { GraduationCap } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatMoney } from "@/lib/money";
import { enrollmentHref, learnHref } from "@/constants/academy";
import type { Enrollment } from "@/types/academy";
import { AccountRow, Details } from "@/components/reusable/account-list";
import CourseStatusBadge from "./course-status-badge";

// Every enrollment, newest first: how much is paid and what's left. A row
// opens it.
export default async function EnrollmentList({
  enrollments,
}: {
  enrollments: Enrollment[];
}) {
  const [t, locale] = await Promise.all([
    getTranslations("Pages.MyCourses"),
    getLocale() as Promise<Locale>,
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {enrollments.map((enrollment) => {
        const paidCount = enrollment.installments.filter(
          (installment) => installment.status === "paid",
        ).length;
        const { outstanding } = enrollment;
        return (
          <AccountRow
            key={enrollment.reference}
            icon={<GraduationCap />}
            title={
              <Link
                href={enrollmentHref(enrollment.reference)}
                className="hover:text-primary"
              >
                {enrollment.course.name[locale]}
              </Link>
            }
            details={
              <Details
                parts={[
                  <span key="reference" dir="ltr">
                    {enrollment.reference}
                  </span>,
                  t("installmentsPaid", {
                    paid: paidCount,
                    count: enrollment.installments_count,
                  }),
                  enrollment.blocked ? (
                    <span key="blocked" className="text-destructive">
                      {t("blocked")}
                    </span>
                  ) : null,
                ]}
              />
            }
            amount={
              outstanding.amount > 0
                ? t("outstandingShort", {
                    amount: formatMoney(
                      outstanding.amount,
                      outstanding.currency,
                      locale,
                    ),
                  })
                : formatMoney(
                    enrollment.price.total.amount,
                    enrollment.price.total.currency,
                    locale,
                  )
            }
            note={<CourseStatusBadge status={enrollment.status} />}
          >
            {["active", "completed"].includes(enrollment.status) && (
              <Link
                href={learnHref(enrollment.reference)}
                className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("enrollment.learn")}
              </Link>
            )}
          </AccountRow>
        );
      })}
    </ul>
  );
}
