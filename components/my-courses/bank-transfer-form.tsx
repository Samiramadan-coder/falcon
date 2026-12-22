"use client";

import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import type { BusinessSettings } from "@/types/business-settings";
import { sendBankTransfer } from "@/lib/api/academy";
import { toFormData } from "@/lib/api/form-data";
import {
  RECEIPT_ACCEPT,
  RECEIPT_MAX_BYTES,
  RECEIPT_MAX_MB,
  TRANSFER_REFERENCE_MAX,
  isAllowedReceipt,
} from "@/lib/bank-transfer";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { useToday } from "@/hooks/use-today";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import { Input } from "@/components/ui/input";
import CopyButton from "@/components/reusable/copy-button";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import { useMoney } from "@/components/booking/use-money";

type Field = "receipt" | "transferredOn" | "transferReference";
type Errors = Partial<Record<Field, string>>;

// The API's field names, for its validation errors.
const apiFields: Record<string, Field> = {
  receipt: "receipt",
  transferred_on: "transferredOn",
  transfer_reference: "transferReference",
};

// Paying an installment by bank transfer: the club's bank details to copy,
// the amount, then the receipt, the date it was sent and the bank's
// reference. The transfer then waits for Finance to confirm it.
export default function BankTransferForm({
  reference,
  number,
  total,
  bank,
}: {
  // The enrollment's reference and the installment's number.
  reference: string;
  number: number;
  total: Money;
  bank: BusinessSettings["payments"];
}) {
  const t = useTranslations("Pages.MyCourses.transfer");
  const locale = useLocale();
  const money = useMoney();
  const router = useRouter();
  const id = useId();
  // The API refuses a date after today on the club's clock.
  const today = useToday(EVENT_TIME_ZONE);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [transferredOn, setTransferredOn] = useState("");
  const [transferReference, setTransferReference] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // State updates land after a render: a second click in between would
  // otherwise send again.
  const busy = useRef(false);
  const idempotencyKey = useIdempotencyKey();

  const changed = (field: Field) => {
    setErrors((all) => ({ ...all, [field]: undefined }));
    setError(null);
    idempotencyKey.reset();
  };
  const fieldError = (field: Field) =>
    errors[field] ? { type: "manual", message: errors[field] } : undefined;

  const validate = () => {
    const next: Errors = {};
    if (!receipt) next.receipt = t("errors.receipt");
    else if (!isAllowedReceipt(receipt)) next.receipt = t("errors.receiptType");
    else if (receipt.size > RECEIPT_MAX_BYTES) {
      next.receipt = t("errors.receiptSize", { max: RECEIPT_MAX_MB });
    }
    if (!transferredOn) next.transferredOn = t("errors.date");
    else if (today && transferredOn > today) {
      next.transferredOn = t("errors.dateFuture");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy.current || !validate()) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const result = await sendBankTransfer(
        reference,
        number,
        toFormData({
          receipt,
          transferred_on: transferredOn,
          transfer_reference: transferReference.trim() || undefined,
        }),
        idempotencyKey.get(),
      );
      if (!result.ok) {
        const next: Errors = {};
        for (const [field, message] of Object.entries(
          result.fieldErrors ?? {},
        )) {
          if (apiFields[field]) next[apiFields[field]] = message;
        }
        setErrors(next);
        setError(result.message);
        idempotencyKey.reset();
        // Sent from another tab, paid at the desk or switched off meanwhile.
        if (!result.fieldErrors) router.refresh();
        return;
      }
      toast.success(t("sent"));
      idempotencyKey.reset();
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  const note =
    locale === "ar" ? bank.bank_transfer_note_ar : bank.bank_transfer_note_en;
  // Plain digits for the banking app: 11025.00.
  const amount = (total.amount / 100).toFixed(2);
  const details: { label: string; value: string; ltr?: boolean }[] = [
    { label: t("bank"), value: bank.bank_name },
    { label: t("accountName"), value: bank.bank_account_name },
    { label: t("iban"), value: bank.bank_iban, ltr: true },
    { label: t("swift"), value: bank.bank_swift, ltr: true },
  ].filter((detail) => detail.value);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <section
        aria-labelledby={`${id}-bank`}
        className="flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-4"
      >
        <h3 id={`${id}-bank`} className="text-[14px] font-bold">
          {t("detailsTitle")}
        </h3>
        {!details.length && (
          <p className="text-[13px] text-foreground-2">{t("noDetails")}</p>
        )}
        <dl className="flex flex-col gap-2 text-[14px]">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex items-center justify-between gap-3"
            >
              <dt className="shrink-0 text-foreground-2">{detail.label}</dt>
              <dd className="flex min-w-0 items-center gap-1">
                <span
                  dir={detail.ltr ? "ltr" : undefined}
                  className="min-w-0 text-end font-semibold wrap-break-word"
                >
                  {detail.value}
                </span>
                <CopyButton
                  value={detail.value}
                  label={t("copy", { label: detail.label })}
                  copiedLabel={t("copied")}
                />
              </dd>
            </div>
          ))}
          <div
            className={cn(
              "flex items-center justify-between gap-3",
              details.length > 0 && "border-t border-border pt-2",
            )}
          >
            <dt className="shrink-0 font-semibold">{t("amount")}</dt>
            <dd className="flex items-center gap-1">
              <span className="whitespace-nowrap text-[16px] font-bold text-primary">
                {money(total.amount, total.currency)}
              </span>
              <CopyButton
                value={amount}
                label={t("copy", { label: t("amount") })}
                copiedLabel={t("copied")}
              />
            </dd>
          </div>
        </dl>
        <p className="text-[13px] text-foreground-2">{t("amountHint")}</p>
        {note && <p className="text-[13px] text-foreground-2">{note}</p>}
      </section>

      {/* minmax(0,1fr) and min-w-0: a date input's intrinsic width would
          otherwise widen the page at 390 px. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <LabeledField
          id={`${id}-receipt`}
          label={t("receipt")}
          required
          error={fieldError("receipt")}
          className="sm:col-span-2"
        >
          <label
            htmlFor={`${id}-receipt`}
            className={cn(
              "flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-border bg-background px-4 py-3 text-center text-[13px] transition-colors hover:border-primary has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/30",
              errors.receipt && "border-destructive",
            )}
          >
            <Upload className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">
              {receipt?.name ?? t("choose", { max: RECEIPT_MAX_MB })}
            </span>
            <input
              id={`${id}-receipt`}
              type="file"
              accept={RECEIPT_ACCEPT}
              disabled={submitting}
              className="sr-only"
              aria-invalid={!!errors.receipt}
              onChange={(event) => {
                setReceipt(event.target.files?.[0] ?? null);
                changed("receipt");
              }}
            />
          </label>
        </LabeledField>
        <LabeledField
          id={`${id}-date`}
          label={t("date")}
          required
          error={fieldError("transferredOn")}
        >
          <Input
            id={`${id}-date`}
            type="date"
            value={transferredOn}
            max={today || undefined}
            disabled={submitting}
            aria-invalid={!!errors.transferredOn}
            onChange={(event) => {
              setTransferredOn(event.target.value);
              changed("transferredOn");
            }}
            className={controlClassName}
          />
        </LabeledField>
        <LabeledField
          id={`${id}-reference`}
          label={t("reference")}
          error={fieldError("transferReference")}
        >
          <Input
            id={`${id}-reference`}
            value={transferReference}
            disabled={submitting}
            maxLength={TRANSFER_REFERENCE_MAX}
            autoComplete="off"
            dir="ltr"
            aria-invalid={!!errors.transferReference}
            onChange={(event) => {
              setTransferReference(event.target.value);
              changed("transferReference");
            }}
            className={cn(controlClassName, "rtl:text-end")}
          />
        </LabeledField>
      </div>

      <FormError message={error} />

      <SubmitBtn
        loading={submitting}
        loadingLabel={t("sending")}
        className="h-11 rounded-xl text-[15px] font-semibold"
      >
        {t("submit")}
      </SubmitBtn>
    </form>
  );
}
