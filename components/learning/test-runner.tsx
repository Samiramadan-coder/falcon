"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/time";
import { startTest, submitTest } from "@/lib/api/learning";
import type { HubTest, TestAttempt } from "@/types/learning";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  ActionLink,
  ActionPanel,
  DetailCard,
} from "@/components/reusable/detail/detail-card";
import TestFacts from "./test-facts";
import TestReviewList from "./test-review";

type View = "intro" | "running" | "result";

const clock = (seconds: number) => {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  return `${minutes}:${String(safe % 60).padStart(2, "0")}`;
};

// One module test, start to finish: the facts and the status (intro), the
// questions with the countdown (running), then the mark and the review
// (result). The API marks it: the page never sees the answers until then.
export default function TestRunner({
  reference,
  test,
  attempts,
  nextHref,
  nextIsLesson,
  hubHref,
}: {
  reference: string;
  test: HubTest;
  attempts: TestAttempt[];
  nextHref: string;
  nextIsLesson: boolean;
  hubHref: string;
}) {
  const t = useTranslations("Pages.Learning.test");
  const format = useFormatter();
  const router = useRouter();
  const locale = useLocale() as Locale;
  const [view, setView] = useState<View>("intro");
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const autoSubmitted = useRef(false);
  const sending = useRef(false);
  // When the time runs out, on this device's clock; null with no limit.
  const [deadline, setDeadline] = useState<number | null>(null);

  const dateTime = (iso: string) => formatDateTime(format, iso);

  const submitted = attempts.filter((item) => item.status !== "in_progress");

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      const result = await startTest(reference, test.id);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      autoSubmitted.current = false;
      setAnswers({});
      const { attempt: started, secondsLeft } = result.data;
      setDeadline(
        secondsLeft === null ? null : Date.now() + secondsLeft * 1000,
      );
      setRemaining(secondsLeft);
      setAttempt(started);
      setView("running");
    } finally {
      setStarting(false);
    }
  };

  const submit = useCallback(async () => {
    // The countdown and the button may both ask at the last second.
    if (!attempt || sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setError(null);
    setConfirming(false);
    try {
      const result = await submitTest(
        reference,
        test.id,
        attempt.id,
        Object.entries(answers).map(([questionId, option]) => ({
          questionId: Number(questionId),
          option,
        })),
      );
      if (!result.ok) {
        setError(result.message);
        // Closed already (out of time, or sent from another tab): back to
        // the test's page, which shows how it went.
        if (
          result.code === "attempt_expired" ||
          result.code === "attempt_already_submitted"
        ) {
          setView("intro");
          router.refresh();
        }
        return;
      }
      setAttempt(result.data);
      setView("result");
      window.scrollTo({ top: 0 });
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  }, [attempt, answers, reference, router, test.id]);

  // The countdown to the time limit; at zero what was answered is sent.
  useEffect(() => {
    if (view !== "running" || deadline === null) return;
    const tick = () => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0 && !autoSubmitted.current) {
        autoSubmitted.current = true;
        toast.info(t("timeUp"));
        submit();
      }
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [view, deadline, submit, t]);

  const questions = attempt?.questions ?? [];

  if (view === "running" && attempt) {
    const unanswered = questions.length - Object.keys(answers).length;
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-big-shoulders text-[clamp(28px,5vw,40px)] font-extrabold leading-tight">
            {test.title[locale]}
          </h1>
          {remaining !== null && (
            <p
              className={cn(
                "rounded-full border px-4 py-1.5 text-[15px] font-semibold",
                remaining <= 60
                  ? "border-destructive/40 text-destructive"
                  : "border-border",
              )}
              role="timer"
              dir="ltr"
            >
              {clock(remaining)}
            </p>
          )}
        </header>

        <p className="text-sm text-foreground-2" dir="auto">
          {t("answered", {
            done: Object.keys(answers).length,
            total: questions.length,
          })}
        </p>

        <ol className="flex flex-col gap-4">
          {questions.map((question, index) => (
            <li key={question.id}>
              <fieldset className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                <legend className="px-1 text-[16px] font-semibold">
                  <span dir="ltr">{index + 1}.</span> {question.text[locale]}
                </legend>
                {question.hint && (
                  <p className="text-[13px] text-foreground-2">
                    {question.hint[locale]}
                  </p>
                )}
                <RadioGroup
                  disabled={submitting}
                  value={
                    answers[question.id] === undefined
                      ? ""
                      : String(answers[question.id])
                  }
                  onValueChange={(value) =>
                    setAnswers((current) => ({
                      ...current,
                      [question.id]: Number(value),
                    }))
                  }
                  className="gap-2"
                >
                  {question.options.map((option, optionIndex) => {
                    const id = `q${question.id}-o${optionIndex}`;
                    return (
                      <Label
                        key={optionIndex}
                        htmlFor={id}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[15px] font-normal transition-colors",
                          answers[question.id] === optionIndex
                            ? "border-primary bg-primary/8"
                            : "border-border hover:border-primary/50",
                        )}
                      >
                        <RadioGroupItem id={id} value={String(optionIndex)} />
                        {option[locale]}
                      </Label>
                    );
                  })}
                </RadioGroup>
              </fieldset>
            </li>
          ))}
        </ol>

        <FormError message={error} />

        <SubmitBtn
          type="button"
          loading={submitting}
          loadingLabel={t("submitting")}
          onClick={() => (unanswered > 0 ? setConfirming(true) : submit())}
          className="h-11 w-fit rounded-xl px-8 text-[15px] font-semibold"
        >
          {t("submit")}
        </SubmitBtn>

        <Dialog open={confirming} onOpenChange={setConfirming}>
          <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
            <DialogHeader className="pr-8">
              <DialogTitle>{t("confirmTitle")}</DialogTitle>
              <DialogDescription>
                {t("confirmBody", { count: unanswered })}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-11 cursor-pointer rounded-xl"
                onClick={() => setConfirming(false)}
              >
                {t("keepAnswering")}
              </Button>
              <Button
                type="button"
                className="h-11 cursor-pointer rounded-xl px-6"
                onClick={submit}
              >
                {t("submitAnyway")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (view === "result" && attempt) {
    const passed = attempt.passed === true;
    return (
      <div className="flex flex-col gap-6">
        <ActionPanel tone={passed ? "success" : "danger"}>
          <p className="flex items-center gap-2 text-lg font-semibold">
            {passed ? (
              <CheckCircle2 className="size-6 text-emerald-400" aria-hidden="true" />
            ) : (
              <XCircle className="size-6 text-destructive" aria-hidden="true" />
            )}
            {passed ? t("result.passed") : t("result.failed")}
          </p>
          <p className="font-big-shoulders text-5xl font-extrabold" dir="ltr">
            {attempt.score_percent}%
          </p>
          <p className="text-[14px] text-foreground-2">
            {t("result.summary", {
              correct: attempt.correct_count ?? 0,
              total: attempt.total_count,
              mark: test.pass_percent,
            })}
          </p>
          {passed ? (
            <ActionLink href={nextHref}>{nextIsLesson ? t("result.nextModule") : t("result.backToCourse")}</ActionLink>
          ) : (
            <div className="flex flex-col gap-3">
              {test.status === "retake_wait" && test.retake_available_at && (
                <p className="text-[14px]">
                  {t("result.retakeAt", {
                    date: dateTime(test.retake_available_at),
                  })}
                </p>
              )}
              {test.status === "attempts_exhausted" && (
                <p className="text-[14px]">{t("result.exhausted")}</p>
              )}
              <div className="flex flex-wrap gap-3">
                {test.status !== "retake_wait" &&
                  test.status !== "attempts_exhausted" && (
                    <Button
                      type="button"
                      className="h-11 cursor-pointer rounded-xl px-6"
                      onClick={() => setView("intro")}
                    >
                      {t("result.tryAgain")}
                    </Button>
                  )}
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl px-6"
                >
                  <Link href={hubHref}>
                    {t("result.backToCourse")}
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </ActionPanel>

        <DetailCard title={t("result.review")}>
          <TestReviewList review={attempt.review ?? []} />
        </DetailCard>
      </div>
    );
  }

  const canStart = test.status === "open" || test.status === "in_progress";
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
          {test.title[locale]}
        </h1>
      </header>

      <DetailCard title={t("about")}>
        <TestFacts test={test} />
      </DetailCard>

      {test.status === "locked" && (
        <ActionPanel tone="info">
          <p className="text-[14px]">{t("lockedBody")}</p>
        </ActionPanel>
      )}
      {test.status === "passed" && (
        <ActionPanel tone="success">
          <p className="font-semibold">{t("passedTitle")}</p>
          <ActionLink href={nextHref}>{nextIsLesson ? t("result.nextModule") : t("result.backToCourse")}</ActionLink>
        </ActionPanel>
      )}
      {test.status === "retake_wait" && test.retake_available_at && (
        <ActionPanel tone="info">
          <p className="text-[14px]">
            {t("retakeWait", { date: dateTime(test.retake_available_at) })}
          </p>
        </ActionPanel>
      )}
      {test.status === "attempts_exhausted" && (
        <ActionPanel tone="danger">
          <p className="text-[14px]">{t("exhausted")}</p>
        </ActionPanel>
      )}

      <FormError message={error} />

      {canStart && (
        <SubmitBtn
          type="button"
          onClick={start}
          loading={starting}
          loadingLabel={t("starting")}
          className="h-11 w-fit rounded-xl px-8 text-[15px] font-semibold"
        >
          {test.status === "in_progress" ? t("resume") : t("start")}
        </SubmitBtn>
      )}

      {submitted.length > 0 && (
        <DetailCard title={t("history")}>
          <ul className="flex flex-col gap-3">
            {submitted.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-border bg-background/40 p-4"
              >
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 text-[15px] font-semibold">
                    <span>
                      {item.submitted_at && dateTime(item.submitted_at)}
                    </span>
                    <span
                      dir="ltr"
                      className={
                        item.passed ? "text-emerald-400" : "text-destructive"
                      }
                    >
                      {item.score_percent !== undefined
                        ? `${item.score_percent}%`
                        : t(`attemptStatuses.${item.status}` as never)}
                    </span>
                  </summary>
                  {item.review && (
                    <div className="mt-4">
                      <TestReviewList review={item.review} />
                    </div>
                  )}
                </details>
              </li>
            ))}
          </ul>
        </DetailCard>
      )}
    </div>
  );
}
