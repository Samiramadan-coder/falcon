import { FileText, Video } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/time";
import { translateOr } from "@/lib/translate-or";
import {
  CERTIFICATES_PATH,
  enrollmentHref,
  lessonHref,
  practicalHref,
  testHref,
} from "@/constants/academy";
import type { HubModule, LearningHub as Hub } from "@/types/learning";
import { Badge } from "@/components/ui/badge";
import {
  ActionLink,
  ActionPanel,
  BackLink,
  DetailCard,
  DetailRows,
  TextLink,
} from "@/components/reusable/detail/detail-card";
import ProgressBar from "./progress-bar";
import StatusIcon from "./status-icon";
import SessionsList from "./sessions-list";
import TestFacts from "./test-facts";

const rowClassName =
  "flex items-center gap-3 rounded-xl border border-border bg-background/40 px-4 py-3";

const testBadgeClassName: Record<string, string> = {
  passed: "bg-emerald-500/12 text-emerald-400",
  open: "bg-primary/12 text-primary",
  in_progress: "bg-primary/12 text-primary",
  retake_wait: "bg-sky-500/12 text-sky-400",
  attempts_exhausted: "bg-destructive/12 text-destructive",
};

// One enrollment's learning hub: where the trainee is in the theory, the
// practical training and the checkride, and the certificate. The API works
// out what is open, locked or done; this only shows it.
export default async function LearningHub({ learning }: { learning: Hub }) {
  const [t, myCourses, locale] = await Promise.all([
    getTranslations("Pages.Learning.hub"),
    getTranslations("Pages.MyCourses"),
    getLocale() as Promise<Locale>,
  ]);

  const reference = learning.enrollment;
  const { theory, practical, checkride, certificate } = learning;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={enrollmentHref(reference)} label={t("back")} />

      <header className="flex flex-col gap-3">
        <p className="text-sm text-foreground-2">
          {t("enrollment")}{" "}
          <span dir="ltr" className="font-semibold text-foreground">
            {reference}
          </span>
        </p>
        <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
          {learning.course.name[locale]}
        </h1>
        <ProgressBar value={learning.progress_percent} label={t("progress")} />
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground-2">
          <span className="font-semibold text-foreground" dir="ltr">
            {learning.progress_percent}%
          </span>
          <span>
            {t("theoryCounts", {
              lessons: theory.lessons_completed,
              lessonsTotal: theory.lessons_total,
              tests: theory.tests_passed,
              testsTotal: theory.tests_total,
            })}
          </span>
        </p>
      </header>

      {learning.blocked && learning.blocked_reason && (
        <ActionPanel tone="danger">
          <p className="font-semibold">{myCourses("enrollment.blockedTitle")}</p>
          <p className="text-[14px]">
            {translateOr(
              myCourses,
              `blockedReasons.${learning.blocked_reason}`,
              learning.blocked_reason,
            )}
          </p>
          <TextLink href={enrollmentHref(reference)}>
            {t("goToEnrollment")}
          </TextLink>
        </ActionPanel>
      )}

      <section aria-labelledby="theory" className="flex flex-col gap-4">
        <h2
          id="theory"
          className="font-big-shoulders text-2xl font-extrabold"
        >
          {t("theory")}
        </h2>
        {learning.modules.map((module, index) => (
          <ModuleCard
            key={module.id}
            module={module}
            index={index + 1}
            reference={reference}
            locale={locale}
          />
        ))}
      </section>

      <DetailCard title={t("practical.title")}>
        <div className="flex flex-col gap-4">
          {!practical.unlocked ? (
            <p className="text-[14px] text-foreground-2">
              {t("practical.locked")}
            </p>
          ) : (
            <>
              <ProgressBar
                value={
                  practical.required_hours
                    ? (practical.completed_hours / practical.required_hours) *
                      100
                    : 0
                }
                label={t("practical.hours")}
              />
              <DetailRows
                rows={[
                  [
                    t("practical.hours"),
                    <span key="hours" dir="ltr">
                      {t("practical.hoursOf", {
                        done: practical.completed_hours,
                        required: practical.required_hours,
                      })}
                    </span>,
                  ],
                  [t("practical.remaining"), String(practical.remaining_hours)],
                  [
                    t("practical.sessions"),
                    String(practical.sessions_completed),
                  ],
                ]}
              />
              {practical.more_training && (
                <p className="text-[14px] text-foreground-2">
                  {t("practical.moreTraining")}
                </p>
              )}
            </>
          )}
          {practical.topics.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold">{t("practical.topics")}</p>
              <ul className="flex flex-col gap-1.5 text-[14px] text-foreground-2">
                {practical.topics.map((topic) => (
                  <li key={topic.id}>{topic.title[locale]}</li>
                ))}
              </ul>
            </div>
          )}
          {practical.can_book && (
            <ActionLink href={practicalHref(reference)}>
              {t("practical.book")}
            </ActionLink>
          )}
        </div>
      </DetailCard>

      <DetailCard title={t("checkride.title")}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge
              className={cn(
                "h-6 px-2.5 text-[12px]",
                checkride.status === "passed"
                  ? "bg-emerald-500/12 text-emerald-400"
                  : checkride.status === "needs_more_training"
                    ? "bg-destructive/12 text-destructive"
                    : checkride.status === "locked"
                      ? "bg-foreground/10 text-foreground-2"
                      : "bg-primary/12 text-primary",
              )}
            >
              {translateOr(
                t,
                `checkride.statuses.${checkride.status}`,
                checkride.status,
              )}
            </Badge>
          </div>
          <p className="text-[14px] text-foreground-2">
            {translateOr(t, `checkride.hints.${checkride.status}`, "")}
          </p>
          {checkride.can_book && (
            <ActionLink href={`${practicalHref(reference)}?kind=checkride`}>
              {t("checkride.book")}
            </ActionLink>
          )}
        </div>
      </DetailCard>

      {learning.upcoming_sessions.length > 0 && (
        <DetailCard title={t("upcoming")}>
          <SessionsList
            reference={reference}
            sessions={learning.upcoming_sessions}
          />
        </DetailCard>
      )}

      <DetailCard title={t("certificate.title")}>
        <div className="flex flex-col gap-3">
          {certificate.status === "valid" || certificate.status === "revoked" ? (
            <>
              <DetailRows
                rows={[
                  [
                    t("certificate.number"),
                    <span key="number" dir="ltr">
                      {certificate.number}
                    </span>,
                  ],
                  [
                    t("certificate.status"),
                    t(`certificate.statuses.${certificate.status}` as never),
                  ],
                ]}
              />
              <TextLink href={CERTIFICATES_PATH}>
                {t("certificate.view")}
              </TextLink>
            </>
          ) : (
            <>
              <p className="text-[14px] text-foreground-2">
                {t("certificate.notIssued")}
              </p>
              <ul className="flex flex-col gap-1.5 text-[14px]">
                {certificate.missing.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <StatusIcon status="locked" className="size-4" />
                    {translateOr(t, `certificate.missing.${item}`, item)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </DetailCard>
    </div>
  );
}

async function ModuleCard({
  module,
  index,
  reference,
  locale,
}: {
  module: HubModule;
  index: number;
  reference: string;
  locale: Locale;
}) {
  const [t, format] = await Promise.all([
    getTranslations("Pages.Learning.hub"),
    getFormatter(),
  ]);
  const { test } = module;

  return (
    <DetailCard title={`${index}. ${module.title[locale]}`}>
      <div className="flex flex-col gap-3">
        {module.lessons.length === 0 && !test && (
          <p className="flex items-center gap-2 text-[14px] text-foreground-2">
            <StatusIcon status={module.status} />
            {t(`moduleStatuses.${module.status}` as never)}
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {module.lessons.map((lesson) => {
            const Icon = lesson.type === "video" ? Video : FileText;
            const body = (
              <>
                <StatusIcon status={lesson.status} />
                <Icon
                  className="size-4 shrink-0 text-foreground-2"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium">
                  {lesson.title[locale]}
                </span>
                <span className="shrink-0 text-[13px] text-foreground-2">
                  {t("minutes", { count: lesson.duration_minutes })}
                </span>
                {lesson.status !== "locked" && (
                  <span className="shrink-0 text-[13px] font-semibold text-primary">
                    {lesson.status === "completed"
                      ? t(lesson.type === "video" ? "lesson.watchAgain" : "lesson.readAgain")
                      : lesson.position_seconds > 0
                        ? t("lesson.continue")
                        : t("lesson.start")}
                  </span>
                )}
              </>
            );
            return (
              <li key={lesson.id}>
                {lesson.status === "locked" ? (
                  <div className={cn(rowClassName, "opacity-60")}>{body}</div>
                ) : (
                  <Link
                    href={lessonHref(reference, lesson.id)}
                    className={cn(rowClassName, "hover:border-primary/50")}
                  >
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        {test && (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <StatusIcon status={test.status} />
                <span className="text-[15px] font-semibold">
                  {test.title[locale]}
                </span>
              </div>
              <Badge
                className={cn(
                  "h-6 px-2.5 text-[12px]",
                  testBadgeClassName[test.status] ?? "bg-foreground/10 text-foreground-2",
                )}
              >
                {translateOr(t, `test.statuses.${test.status}`, test.status)}
              </Badge>
            </div>
            <TestFacts
              test={test}
              retakeAt={
                test.status === "retake_wait" && test.retake_available_at
                  ? formatDateTime(format, test.retake_available_at)
                  : null
              }
            />
            {test.status !== "locked" && (
              <ActionLink
                href={testHref(reference, test.id)}
                variant={test.status === "passed" ? "outline" : "default"}
              >
                {test.status === "in_progress"
                  ? t("test.resume")
                  : test.status === "open"
                    ? t("test.take")
                    : t("test.view")}
              </ActionLink>
            )}
          </div>
        )}
      </div>
    </DetailCard>
  );
}
