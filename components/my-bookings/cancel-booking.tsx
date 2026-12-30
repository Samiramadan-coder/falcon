"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RotateCw } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { DetailRow } from "@/components/reusable/detail/detail-card";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import ConfirmDialog from "@/components/reusable/confirm-dialog";
import { useMoney } from "@/components/booking/use-money";
import { formatDateTime } from "@/lib/time";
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

  const dateTime = (iso: string) => formatDateTime(format, iso);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      labels={{
        action: t("action"),
        title: t("title"),
        description: t("description", { reference }),
        keep: t("keep"),
        confirm: t("confirm"),
        confirming: t("confirming"),
      }}
      error={error}
      submitting={submitting}
      disabled={preview.state !== "ready"}
      onConfirm={onConfirm}
    >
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
    </ConfirmDialog>
  );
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
  const { paid, fee, refund, destination } = preview;
  const outcome = preview.voucher_outcome;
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
        <DetailRow
          label={t("paid")}
          value={money(paid.amount, paid.currency)}
        />
        {fee.amount > 0 && (
          <DetailRow
            label={t("fee")}
            value={`−${money(fee.amount, fee.currency)}`}
          />
        )}
        <Separator />
        <DetailRow
          label={t("refund")}
          value={money(refund.amount, refund.currency)}
          strong
        />
        {!nothingBack && (
          <DetailRow
            label={t("to")}
            value={t.has(destinationKey) ? t(destinationKey) : destination}
          />
        )}
      </dl>

      {/* What happens to the company voucher that paid for it. */}
      {outcome && (
        <p
          className={cn(
            "rounded-xl px-4 py-3",
            outcome === "returned"
              ? "bg-emerald-500/12 text-emerald-400"
              : "bg-destructive/12 text-destructive",
          )}
        >
          {preview.voucher_message || t(`voucher.${outcome}`)}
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
