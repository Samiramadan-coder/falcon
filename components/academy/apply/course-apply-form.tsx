"use client";

import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Money } from "@/types/fleet";
import type { AcademyPayChoice } from "@/types/academy";
import { applyToCourse } from "@/lib/api/academy";
import { APPLICATION_NOTES_MAX, applicationHref } from "@/constants/academy";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import SubmitBtn from "@/components/reusable/submit-btn";
import { controlClassName } from "@/components/reusable/labeled-field";
import { useMoney } from "@/components/booking/use-money";
import { cn } from "@/lib/utils";
import DocumentUploads, {
  useDocumentUploads,
  type DocumentSlot,
} from "@/components/academy/document-uploads";
import PaymentMethodPicker, {
  isWalletShort,
} from "@/components/academy/payment-method-picker";
import ApprovalFee, { type ApprovalFeeAmounts } from "./approval-fee";
import { applyCardClassName, applyCardTitleClassName } from "./shared";

// Applying for a course: the documents on file (or new ones), a note for
// the reviewers, the consent and how to pay the approval fee. Submitting
// uploads what's missing, then applies. Wallet and waived fees go straight
// to review; a card goes to the gateway; the desk waits for staff.
export default function CourseApplyForm({
  courseKey,
  fee,
  methods,
  walletBalance,
  documents,
}: {
  courseKey: string;
  fee: ApprovalFeeAmounts;
  methods: AcademyPayChoice[];
  walletBalance: Money | null;
  documents: DocumentSlot[];
}) {
  const t = useTranslations("Pages.Academy.apply");
  const money = useMoney();
  const router = useRouter();
  const id = useId();
  const uploads = useDocumentUploads(documents);

  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [method, setMethod] = useState<AcademyPayChoice | null>(
    methods[0] ?? null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // One per submitted form: a retry can't apply twice, and a changed form
  // isn't refused as a reused key.
  const idempotencyKey = useRef("");
  const changed = () => {
    idempotencyKey.current = "";
    setError(null);
  };

  const payNow = !fee.waived;
  // The desk is the API's default, so an application can always be sent.
  const paymentMethod: AcademyPayChoice = payNow
    ? (method ?? "pay_at_desk")
    : "pay_at_desk";
  const walletShort =
    payNow && isWalletShort(method, walletBalance, fee.total);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const documentsOk = uploads.validate();
    setConsentError(!consent);
    if (!documentsOk || !consent || walletShort) return;

    idempotencyKey.current ||= crypto.randomUUID();
    setSubmitting(true);
    setError(null);
    try {
      const uploadError = await uploads.upload();
      if (uploadError) {
        setError(uploadError);
        return;
      }

      const result = await applyToCourse(
        courseKey,
        { notes, paymentMethod },
        idempotencyKey.current,
      );
      if (!result.ok) {
        // Already applied (e.g. from another tab): the page sends them to
        // that application.
        if (result.code === "application_exists") {
          router.refresh();
          return;
        }
        setError(result.message);
        return;
      }

      const application = result.data;
      if (application.checkout?.status === "pending") {
        // The gateway's page; it sends the customer back to /my-courses.
        window.location.assign(application.checkout.url);
        return;
      }
      toast.success(
        application.status === "submitted" ? t("doneSubmitted") : t("doneDesk"),
      );
      router.push(applicationHref(application.reference));
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = !payNow
    ? t("submitWaived")
    : paymentMethod === "pay_at_desk"
      ? t("submitDesk")
      : t("submitPay", { amount: money(fee.total.amount, fee.total.currency) });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <ApprovalFee fee={fee} />

      <section className={applyCardClassName}>
        <div className="flex flex-col gap-1">
          <h2 className={applyCardTitleClassName}>{t("documentsTitle")}</h2>
          <p className="text-[13px] leading-relaxed text-foreground-2">
            {t("documentsIntro")}
          </p>
        </div>
        <DocumentUploads state={uploads} disabled={submitting} />
      </section>

      <section className={applyCardClassName}>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-notes`} className={applyCardTitleClassName}>
            {t("notes")}
            <span className="font-normal text-foreground-2">
              {t("optional")}
            </span>
          </Label>
          <textarea
            id={`${id}-notes`}
            value={notes}
            rows={4}
            maxLength={APPLICATION_NOTES_MAX}
            disabled={submitting}
            placeholder={t("notesPlaceholder")}
            onChange={(event) => {
              setNotes(event.target.value);
              changed();
            }}
            className={cn(controlClassName, "h-auto resize-y py-3 text-[15px] md:text-[15px]")}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-start gap-3">
            <Checkbox
              id={`${id}-consent`}
              checked={consent}
              disabled={submitting}
              aria-invalid={consentError}
              onCheckedChange={(value) => {
                setConsent(value === true);
                setConsentError(false);
              }}
              className="mt-0.5 cursor-pointer"
            />
            <Label
              htmlFor={`${id}-consent`}
              className="cursor-pointer text-[13px] leading-relaxed font-normal"
            >
              {t("consent")}
            </Label>
          </div>
          {consentError && (
            <p role="alert" className="text-[13px] text-destructive">
              {t("consentRequired")}
            </p>
          )}
        </div>
      </section>

      {payNow && (
        <section className={applyCardClassName}>
          <PaymentMethodPicker
            id={`${id}-method`}
            methods={methods}
            value={method}
            onChange={(next) => {
              setMethod(next);
              changed();
            }}
            walletBalance={walletBalance}
            total={fee.total}
          />
        </section>
      )}

      {error && (
        <p role="alert" className="text-[14px] text-destructive">
          {error}
        </p>
      )}

      <SubmitBtn
        disabled={walletShort}
        loading={submitting}
        loadingLabel={t("submitting")}
        className="h-auto rounded-2xl py-3.75 text-[14px] font-semibold"
      >
        {submitLabel}
      </SubmitBtn>
    </form>
  );
}
