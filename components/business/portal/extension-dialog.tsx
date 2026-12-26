"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { addDays } from "@/lib/booking-dates";
import { requestExtension } from "@/lib/api/portal";
import { useToday } from "@/hooks/use-today";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import type { PortalVoucher } from "@/types/portal";

const REASON_MAX = 500;

// Asks staff for more time on the picked codes. The new last day must be
// after today and after the latest one they have.
export default function ExtensionDialog({
  vouchers,
  onDone,
}: {
  vouchers: PortalVoucher[];
  onDone: () => void;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.extension");
  const tCommon = useTranslations("Auth.Common");
  const format = useFormatter();
  const today = useToday(EVENT_TIME_ZONE);
  const [open, setOpen] = useState(false);
  const [expiresOn, setExpiresOn] = useState("");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const latest = vouchers.reduce(
    (max, { expires_on }) => (expires_on > max ? expires_on : max),
    today,
  );
  const dateError =
    !expiresOn || expiresOn <= latest
      ? t("dateError", {
          date: latest
            ? formatDate(format, latest, { dateStyle: "medium" })
            : "",
        })
      : undefined;
  const reasonError = reason.trim() ? undefined : t("reasonError");

  const submit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (dateError || reasonError) return;
    setSending(true);
    const result = await requestExtension({
      codes: vouchers.map(({ code }) => code),
      expiresOn,
      reason: reason.trim(),
    }).catch(() => null);
    setSending(false);
    if (!result?.ok) {
      const codes = (
        result?.data as { codes?: unknown } | null | undefined
      )?.codes;
      setError(
        [
          result?.message ?? tCommon("genericError"),
          Array.isArray(codes) ? codes.join(", ") : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
      return;
    }
    toast.success(t("done"));
    setOpen(false);
    onDone();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !sending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button
          type="button"
          className="h-11 cursor-pointer rounded-xl px-5 font-semibold"
        >
          {t("action")}
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle className="font-big-shoulders text-2xl font-extrabold">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-foreground-2">
            {t("text", { count: vouchers.length })}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex flex-col gap-4"
        >
          <LabeledField
            id="extension-date"
            label={t("date")}
            required
            error={
              submitted && dateError
                ? { type: "custom", message: dateError }
                : undefined
            }
          >
            <Input
              id="extension-date"
              type="date"
              min={latest ? addDays(latest, 1) : undefined}
              value={expiresOn}
              onChange={(event) => setExpiresOn(event.target.value)}
              aria-invalid={submitted && !!dateError}
              className={cn(controlClassName, "scheme-dark")}
            />
          </LabeledField>
          <LabeledField
            id="extension-reason"
            label={t("reason")}
            required
            error={
              submitted && reasonError
                ? { type: "custom", message: reasonError }
                : undefined
            }
          >
            <textarea
              id="extension-reason"
              rows={3}
              maxLength={REASON_MAX}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              aria-invalid={submitted && !!reasonError}
              className={cn(controlClassName, "h-auto resize-y py-3")}
            />
          </LabeledField>
          {error && (
            <p role="alert" className="text-[14px] text-destructive">
              {error}
            </p>
          )}
          <SubmitBtn loading={sending} label={t("submit")} className="h-12" />
        </form>
      </DialogContent>
    </Dialog>
  );
}
