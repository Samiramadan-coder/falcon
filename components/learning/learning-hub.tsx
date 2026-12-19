import { FileText, Video } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { TIME_24 } from "@/lib/time";
import { EVENT_TIME_ZONE } from "@/constants/events";
import {
  CERTIFICATES_PATH,
  enrollmentHref,
  lessonHref,
  practicalHref,
  testHref,
} from "@/constants/academy";
import type { HubModule, LearningHub as Hub } from "@/types/learning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ActionPanel,
  BackLink,
  DetailCard,
  DetailRows,
} from "@/components/my-courses/detail-card";
import ProgressBar from "./progress-bar";
import StatusIcon from "./status-icon";
import SessionsList from "./sessions-list";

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
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Learning.hub"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const myCourses = await getTranslations("Pages.MyCourses");

  const reference = learning.enrollment;
  const { theory, practical, checkride, certificate } = learning;
  const dateTime = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...TIME_24,
      timeZone: EVENT_TIME_ZONE,
    });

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
            {myCourses.has(`blockedReasons.${learning.blocked_reason}` as never)
              ? myCourses(`blockedReasons.${learning.blocked_reason}` as never)
              : learning.blocked_reason}
          </p>
          <Link
            href={enrollmentHref(reference)}
            className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("goToEnrollment")}
          </Link>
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
            retakeAt={dateTime}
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
            <Button
              asChild
              className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
            >
              <Link href={practicalHref(reference)}>
                {t("practical.book")}
              </Link>
            </Button>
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
                      ? "bg-muted text-foreground-2"
                      : "bg-primary/12 text-primary",
              )}
            >
              {t.has(`checkride.statuses.${checkride.status}` as never)
                ? t(`checkride.statuses.${checkride.status}` as never)
                : checkride.status}
            </Badge>
          </div>
          <p className="text-[14px] text-foreground-2">
            {t.has(`checkride.hints.${checkride.status}` as never)
              ? t(`checkride.hints.${checkride.status}` as never)
              : null}
          </p>
          {checkride.can_book && (
            <Button
              asChild
              className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
            >
              <Link href={`${practicalHref(reference)}?kind=checkride`}>
                {t("checkride.book")}
              </Link>
            </Button>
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
              <Link
                href={CERTIFICATES_PATH}
                className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("certificate.view")}
              </Link>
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
                    {t.has(`certificate.missing.${item}` as never)
                      ? t(`certificate.missing.${item}` as never)
                      : item}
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
  retakeAt,
}: {
  module: HubModule;
  index: number;
  reference: string;
  locale: Locale;
  retakeAt: (iso: string) => string;
}) {
  const t = await getTranslations("Pages.Learning.hub");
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
                  testBadgeClassName[test.status] ?? "bg-muted text-foreground-2",
                )}
              >
                {t.has(`test.statuses.${test.status}` as never)
                  ? t(`test.statuses.${test.status}` as never)
                  : test.status}
              </Badge>
            </div>
            <DetailRows
              rows={[
                [t("test.questions"), String(test.questions_count)],
                [
                  t("test.passMark"),
                  <span key="mark" dir="ltr">
                    {test.pass_percent}%
                  </span>,
                ],
                [
                  t("test.timeLimit"),
                  test.time_limit_minutes
                    ? t("minutes", { count: test.time_limit_minutes })
                    : t("test.noLimit"),
                ],
                [
                  t("test.bestScore"),
                  test.best_score_percent !== null ? (
                    <span key="best" dir="ltr">
                      {test.best_score_percent}%
                    </span>
                  ) : null,
                ],
                [
                  t("test.attempts"),
                  test.attempts_left === null
                    ? t("test.unlimited")
                    : t("test.attemptsLeft", { count: test.attempts_left }),
                ],
                [
                  t("test.retakeAt"),
                  test.status === "retake_wait" && test.retake_available_at
                    ? retakeAt(test.retake_available_at)
                    : null,
                ],
              ]}
            />
            {test.status !== "locked" && (
              <Button
                asChild
                variant={test.status === "passed" ? "outline" : "default"}
                className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
              >
                <Link href={testHref(reference, test.id)}>
                  {test.status === "in_progress"
                    ? t("test.resume")
                    : test.status === "open"
                      ? t("test.take")
                      : t("test.view")}
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </DetailCard>
  );
}
