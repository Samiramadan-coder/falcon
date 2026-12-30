"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LESSON_SAVE_INTERVAL } from "@/constants/academy";
import { saveLessonProgress } from "@/lib/api/learning";
import type { Lesson } from "@/types/learning";
import { Button } from "@/components/ui/button";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import { ActionLink, ActionPanel } from "@/components/reusable/detail/detail-card";

type Next = { kind: "lesson" | "test" | "hub"; href: string };

// The text a reading lesson carries: one string, or one per language.
const bodyText = (body: Lesson["body"], locale: Locale) =>
  typeof body === "string" ? body : (body?.[locale] ?? "");

// A video or reading lesson. A video resumes where it was left and saves the
// furthest point as it plays (and when it pauses, ends or the tab is left);
// the API finishes it only after 90% was watched. A reading lesson is
// finished with the button.
export default function LessonPlayer({
  reference,
  lesson,
  next,
}: {
  reference: string;
  lesson: Lesson;
  next: Next;
}) {
  const t = useTranslations("Pages.Learning.lesson");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const furthest = useRef(lesson.position_seconds ?? 0);
  const saved = useRef(lesson.position_seconds ?? 0);
  const saving = useRef(false);
  const [completed, setCompleted] = useState(lesson.completed);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  // The signed link is new each time the page's data reloads (finishing the
  // lesson does): keep the one playing, or the video would start over. null
  // takes the latest, to try again.
  const [playing, setPlaying] = useState(lesson.video?.url ?? null);

  const isVideo = lesson.type === "video" && lesson.video !== null;

  // Sends the furthest point reached, if it moved. One call at a time; a
  // failure is quiet because the next tick or the end sends it again.
  const save = useCallback(async () => {
    const position = Math.floor(furthest.current);
    if (saving.current || completed || position <= saved.current) return;
    saving.current = true;
    try {
      const result = await saveLessonProgress(reference, lesson.id, {
        positionSeconds: position,
      });
      if (result.ok) saved.current = position;
    } finally {
      saving.current = false;
    }
  }, [reference, lesson.id, completed]);

  useEffect(() => {
    if (!isVideo || completed) return;
    const interval = window.setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) save();
    }, LESSON_SAVE_INTERVAL * 1000);
    const onHidden = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onHidden);
      save();
    };
  }, [isVideo, completed, save]);

  const finish = async () => {
    setFinishing(true);
    setError(null);
    try {
      const result = await saveLessonProgress(reference, lesson.id, {
        ...(isVideo && { positionSeconds: furthest.current }),
        completed: true,
      });
      if (!result.ok) {
        const data = result.data as
          | { watched_seconds?: number; required_seconds?: number }
          | undefined;
        setError(
          result.code === "lesson_not_watched" &&
            data?.required_seconds !== undefined
            ? t("notWatched", {
                watched: Math.floor(data.watched_seconds ?? 0),
                required: Math.ceil(data.required_seconds),
              })
            : result.message,
        );
        return;
      }
      saved.current = Math.floor(furthest.current);
      setCompleted(true);
      toast.success(t("done"));
    } finally {
      setFinishing(false);
    }
  };

  const nextLabel =
    next.kind === "lesson"
      ? t("nextLesson")
      : next.kind === "test"
        ? t("takeTest")
        : t("backToCourse");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-foreground-2">
          {t(`types.${lesson.type}` as never)} ·{" "}
          {t("minutes", { count: lesson.duration_minutes })}
        </p>
        <h1 className="font-big-shoulders text-[clamp(28px,5vw,40px)] font-extrabold leading-tight">
          {lesson.title[locale]}
        </h1>
      </header>

      {lesson.type === "video" && (
        <div className="flex flex-col gap-3">
          {lesson.video && (
            <video
              ref={videoRef}
              src={playing ?? lesson.video.url}
              controls
              playsInline
              preload="metadata"
              controlsList="nodownload"
              className="aspect-video w-full rounded-2xl bg-black"
              onLoadedMetadata={(event) => {
                const video = event.currentTarget;
                const start = furthest.current;
                // Not for one that was nearly watched to the end: start over.
                if (start > 0 && start < video.duration - 5) {
                  video.currentTime = start;
                }
              }}
              onTimeUpdate={(event) => {
                furthest.current = Math.max(
                  furthest.current,
                  event.currentTarget.currentTime,
                );
              }}
              onPause={save}
              onEnded={() => {
                furthest.current = Math.max(
                  furthest.current,
                  videoRef.current?.duration ?? 0,
                );
                if (!completed) finish();
              }}
              onError={() => setVideoFailed(true)}
            />
          )}
          {(videoFailed || !lesson.video) && (
            <ActionPanel tone="danger">
              <p className="text-[14px]">{t("videoFailed")}</p>
              <Button
                type="button"
                variant="outline"
                className="h-10 w-fit cursor-pointer rounded-xl"
                onClick={() => {
                  setVideoFailed(false);
                  setPlaying(null);
                  router.refresh();
                }}
              >
                {t("reload")}
              </Button>
            </ActionPanel>
          )}
        </div>
      )}

      {lesson.type === "reading" && (
        <article className="whitespace-pre-line rounded-2xl border border-border bg-card p-6 text-[16px] leading-relaxed">
          {bodyText(lesson.body, locale) || t("noContent")}
        </article>
      )}

      <FormError message={error} />

      {completed ? (
        <ActionPanel tone="success">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-5" aria-hidden="true" />
            {t("completed")}
          </p>
          <ActionLink href={next.href}>{nextLabel}</ActionLink>
        </ActionPanel>
      ) : (
        <SubmitBtn
          type="button"
          onClick={finish}
          loading={finishing}
          loadingLabel={t("finishing")}
          className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
        >
          {t("markComplete")}
        </SubmitBtn>
      )}
    </div>
  );
}
