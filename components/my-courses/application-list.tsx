import { ClipboardCheck } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatMoney } from "@/lib/money";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { applicationHref } from "@/constants/academy";
import type { CourseApplication } from "@/types/academy";
import { AccountRow, Details } from "@/components/reusable/account-list";
import CourseStatusBadge from "./course-status-badge";

// Every course application, newest first. A row opens it.
export default async function ApplicationList({
  applications,
}: {
  applications: CourseApplication[];
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.MyCourses"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {applications.map((application) => {
        const { fee } = application;
        return (
          <AccountRow
            key={application.reference}
            icon={<ClipboardCheck />}
            title={
              <Link
                href={applicationHref(application.reference)}
                className="hover:text-primary"
              >
                {application.course.name[locale]}
              </Link>
            }
            details={
              <Details
                parts={[
                  <span key="reference" dir="ltr">
                    {application.reference}
                  </span>,
                  format.dateTime(
                    new Date(application.submitted_at ?? application.created_at),
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: EVENT_TIME_ZONE,
                    },
                  ),
                ]}
              />
            }
            amount={
              fee.waived
                ? t("feeWaived")
                : formatMoney(fee.total.amount, fee.total.currency, locale)
            }
            note={<CourseStatusBadge status={application.status} />}
          >
            {application.status === "rejected" && application.decision?.reason && (
              <p className="line-clamp-2 text-[13px] text-destructive">
                {t("application.reason", {
                  reason: application.decision.reason,
                })}
              </p>
            )}
          </AccountRow>
        );
      })}
    </ul>
  );
}
