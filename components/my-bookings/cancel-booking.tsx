"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RotateCw } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useMoney } from "@/components/booking/use-money";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import { cancelBooking, getCancellationPreview } from "@/lib/api/bookings";
import type { CancellationPreview } from "@/types/bookings";

// Same limit as the booking notes; the API doesn't publish one.
const REASON_MAX = 500;

type Preview =
  | { state: "loading" }
  | { state: "ready"; data: CancellationPreview }
  | { state: "error"; message: string };

// Opens on the server's preview (rule, fee, refund and where it goes), so
// the customer confirms exactly what the cancel will do.
// `paidOnline`: paid by card at the gateway, which refunds it itself.
// `pointsRedeemed`: Falcon Points spent on it, given back on cancel.
export default function CancelBooking({
  reference,
  paidOnline = false,
  pointsRedeemed = 0,
}: {
  reference: string;
  paidOnline?: boolean;
  pointsRedeemed?: number;
}) {
  const t = useTranslations("Pages.MyBookings.cancel");
  const format = useFormatter();
  const money = useMoney();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<Preview>({ state: "loading" });
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setPreview({ state: "loading" });
    const result = await getCancellationPreview(reference);
    setPreview(
      result.ok
        ? { state: "ready", data: result.data }
        : { state: "error", message: result.message },
    );
  };

  const onOpenChange = (next: boolean) => {
    if (submitting) return;
    setOpen(next);
    if (next) {
      setError(null);
      load();
    }
  };

  const onConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await cancelBooking(reference, reason);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      // cancelBooking refreshes the page.
      toast.success(t("done"));
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const dateTime = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...TIME_24,
      timeZone: EVENT_TIME_ZONE,
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="destructive"
          className="h-11 w-full cursor-pointer rounded-xl text-[15px] font-semibold"
        >
          {t("action")}
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
        {/* The close button sits top-right in both directions. */}
        <DialogHeader className="pr-8">
          <DialogTitle className="font-big-shoulders text-2xl font-extrabold">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-foreground-2">
            {t("description", { reference })}
          </DialogDescription>
        </DialogHeader>

        {preview.state === "loading" ? (
          <div
            role="status"
            aria-label={t("loading")}
            className="flex justify-center py-8"
          >
            <Spinner className="size-6" />
          </div>
        ) : preview.state === "error" ? (
          <div className="flex flex-col items-start gap-3 text-[15px]">
            <p role="alert" className="text-destructive">
              {preview.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={load}
              className="cursor-pointer rounded-full"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              {t("retry")}
            </Button>
          </div>
        ) : (
          <PreviewRows
            preview={preview.data}
            paidOnline={paidOnline}
            pointsRedeemed={pointsRedeemed}
            money={money}
            dateTime={dateTime}
          />
        )}

        {preview.state === "ready" && (
          <LabeledField id="cancel-reason" label={t("reason")}>
            <textarea
              id="cancel-reason"
              rows={3}
              maxLength={REASON_MAX}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t("reasonPlaceholder")}
              className={cn(
                controlClassName,
                "h-auto resize-y py-3 text-[15px] md:text-[15px]",
              )}
            />
          </LabeledField>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 cursor-pointer rounded-xl text-foreground"
          >
            {t("keep")}
          </Button>
          <SubmitBtn
            type="button"
            variant="destructive"
            disabled={preview.state !== "ready"}
            loading={submitting}
            onClick={onConfirm}
            className="h-11 flex-1 rounded-xl text-[15px]"
            label={t("confirm")}
            loadingLabel={t("confirming")}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// null unless the API says what happens to a voucher (EFA-314).
function voucherOutcome(preview: CancellationPreview, locale: Locale) {
  const value = preview.voucher_outcome;
  if (!value) return null;
  const { outcome, message = null } =
    typeof value === "string" ? { outcome: value } : value;
  if (outcome !== "returned" && outcome !== "forfeited") return null;
  return {
    outcome,
    message: typeof message === "object" ? message?.[locale] : message,
  };
}

function PreviewRows({
  preview,
  paidOnline,
  pointsRedeemed,
  money,
  dateTime,
}: {
  preview: CancellationPreview;
  paidOnline: boolean;
  pointsRedeemed: number;
  money: (amount: number, currency: string) => string;
  dateTime: (iso: string) => string;
}) {
  const t = useTranslations("Pages.MyBookings.cancel");
  const locale = useLocale() as Locale;
  const { paid, fee, refund, destination } = preview;
  const voucher = voucherOutcome(preview, locale);
  const free = preview.rule === "free_window";
  const nothingBack = destination === "none" || refund.amount === 0;
  const destinationKey = `destinations.${destination}` as Parameters<
    typeof t
  >[0];

  return (
    <div className="flex flex-col gap-4 text-[15px]">
      {/* Nothing paid: the rule has nothing to refund, the note says so. */}
      {paid.amount > 0 && (
        <p
          className={cn(
            "rounded-xl px-4 py-3",
            free
              ? "bg-emerald-500/12 text-emerald-400"
              : "bg-primary/12 text-primary",
          )}
        >
          {free
            ? t("rules.free_window")
            : t("rules.late", { percent: preview.refund_percent })}
        </p>
      )}

      <dl className="flex flex-col gap-3">
        <Row label={t("paid")} value={money(paid.amount, paid.currency)} />
        {fee.amount > 0 && (
          <Row label={t("fee")} value={`−${money(fee.amount, fee.currency)}`} />
        )}
        <Separator />
        <Row
          label={t("refund")}
          value={money(refund.amount, refund.currency)}
          strong
        />
        {!nothingBack && (
          <Row
            label={t("to")}
            value={t.has(destinationKey) ? t(destinationKey) : destination}
          />
        )}
      </dl>

      {/* What happens to the company voucher that paid for it. */}
      {voucher && (
        <p
          className={cn(
            "rounded-xl px-4 py-3",
            voucher.outcome === "returned"
              ? "bg-emerald-500/12 text-emerald-400"
              : "bg-destructive/12 text-destructive",
          )}
        >
          {voucher.message ?? t(`voucher.${voucher.outcome}`)}
        </p>
      )}

      <p className="text-sm text-foreground-2">
        {nothingBack
          ? t(paid.amount > 0 ? "nothingBackLate" : "nothingBack")
          : destination === "wallet"
            ? t("walletNote")
            : // Paid online: the gateway refunds it; paid at the desk: staff do.
              destination === "card" && paidOnline
              ? t("cardNote")
              : t("staffNote")}
        {pointsRedeemed > 0 && (
          <> {t("pointsBack", { count: pointsRedeemed })}</>
        )}
        {free && preview.free_until && (
          <> {t("freeUntil", { date: dateTime(preview.free_until) })}</>
        )}
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4",
        strong && "text-lg font-bold",
      )}
    >
      <dt className={cn(!strong && "text-foreground-2")}>{label}</dt>
      <dd className={cn("text-end font-semibold", strong && "text-primary")}>
        {value}
      </dd>
    </div>
  );
}
