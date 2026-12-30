"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plane, Video } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/time";
import { translateOr } from "@/lib/translate-or";
import { SESSION_CANCEL_HOURS } from "@/constants/academy";
import { cancelSession } from "@/lib/api/learning";
import type { TrainingSession } from "@/types/learning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FormError from "@/components/reusable/form-error";
import { DetailRow } from "@/components/reusable/detail/detail-card";
import SubmitBtn from "@/components/reusable/submit-btn";

const statusClassName: Record<string, string> = {
  booked: "bg-primary/12 text-primary",
  completed: "bg-emerald-500/12 text-emerald-400",
  no_show: "bg-destructive/12 text-destructive",
  cancelled: "bg-foreground/10 text-foreground-2",
};

// The sessions and checkrides of an enrollment: when, who with, on what, and
// how it went. A booked one can be cancelled at least 24 hours before.
export default function SessionsList({
  reference,
  sessions,
}: {
  reference: string;
  sessions: TrainingSession[];
}) {
  const t = useTranslations("Pages.Learning.sessions");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const [cancelling, setCancelling] = useState<TrainingSession | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateTime = (iso: string) =>
    formatDateTime(format, iso, { weekday: "short" });

  const onConfirm = async () => {
    if (!cancelling) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await cancelSession(reference, cancelling.id);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      toast.success(t("cancelled"));
      setCancelling(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <ul className="flex flex-col gap-3">
        {sessions.map((session) => {
          const Icon = session.mode === "online" ? Video : Plane;
          return (
            <li
              key={session.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-semibold">
                      {t(`kinds.${session.kind}` as never)} ·{" "}
                      <span dir="ltr" className="font-normal text-foreground-2">
                        {session.reference}
                      </span>
                    </span>
                    <span className="text-[14px] text-foreground-2" dir="auto">
                      {dateTime(session.starts_at)}
                    </span>
                  </div>
                </div>
                <Badge
                  className={cn(
                    "h-6 px-2.5 text-[12px]",
                    statusClassName[session.status] ??
                      "bg-foreground/10 text-foreground-2",
                  )}
                >
                  {translateOr(t, `statuses.${session.status}`, session.status)}
                </Badge>
              </div>

              <dl className="flex flex-col gap-1.5 text-[14px]">
                <DetailRow
                  label={t("instructor")}
                  value={session.instructor.name}
                />
                <DetailRow
                  label={t("mode")}
                  value={
                    session.aircraft
                      ? session.aircraft.name[locale]
                      : t(`modes.${session.mode}` as never)
                  }
                />
                {session.hours_credited !== null && (
                  <DetailRow
                    label={t("hoursCredited")}
                    value={<span dir="ltr">{session.hours_credited}</span>}
                  />
                )}
                {session.result && (
                  <DetailRow
                    label={t("result")}
                    value={translateOr(
                      t,
                      `results.${session.result}`,
                      session.result,
                    )}
                  />
                )}
              </dl>

              {session.instructor_notes && (
                <p className="whitespace-pre-line rounded-lg bg-foreground/5 p-3 text-[14px]">
                  {session.instructor_notes}
                </p>
              )}

              {session.cancelled_at && (
                <p className="text-[13px] text-foreground-2">
                  {t(
                    session.cancelled_by === "customer"
                      ? "cancelledBy.customer"
                      : "cancelledBy.staff",
                    { date: dateTime(session.cancelled_at) },
                  )}
                  {session.cancel_reason && ` · ${session.cancel_reason}`}
                </p>
              )}

              {session.status === "booked" && (
                <div className="flex flex-wrap gap-3">
                  {session.join_url && (
                    <Button
                      asChild
                      className="h-10 rounded-xl px-5 text-[14px] font-semibold"
                    >
                      <a
                        href={session.join_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("join")}
                      </a>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    className="h-10 cursor-pointer rounded-xl px-5 text-[14px] font-semibold"
                    onClick={() => {
                      setError(null);
                      setCancelling(session);
                    }}
                  >
                    {t("cancel")}
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <Dialog
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open && !submitting) setCancelling(null);
        }}
      >
        <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
          <DialogHeader className="pr-8">
            <DialogTitle>{t("cancelTitle")}</DialogTitle>
            <DialogDescription>
              {cancelling &&
                t("cancelBody", {
                  date: dateTime(cancelling.starts_at),
                  hours: SESSION_CANCEL_HOURS,
                })}
            </DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              className="h-11 cursor-pointer rounded-xl"
              onClick={() => setCancelling(null)}
            >
              {t("keep")}
            </Button>
            <SubmitBtn
              type="button"
              variant="destructive"
              loading={submitting}
              loadingLabel={t("cancelling")}
              onClick={onConfirm}
              className="h-11 w-auto rounded-xl px-6 text-[15px] font-semibold"
            >
              {t("confirmCancel")}
            </SubmitBtn>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
