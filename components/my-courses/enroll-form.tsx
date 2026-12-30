"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Money } from "@/types/fleet";
import type { AcademyPayChoice } from "@/types/academy";
import { enrollFromApplication } from "@/lib/api/academy";
import { enrollmentHref } from "@/constants/academy";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "@/components/booking/use-money";
import { DetailRow } from "@/components/reusable/detail/detail-card";
import PaymentMethodPicker, {
  isWalletShort,
} from "@/components/academy/payment-method-picker";

// The course price with VAT, split as the API splits it: equal parts, the
// remainder fils on the first.
function split(total: number, count: number) {
  const part = Math.floor(total / count);
  return { first: total - part * (count - 1), rest: part };
}

// Enrolling from an approved application: how many installments, and how
// to pay the first one (wallet, card, bank transfer or at the desk).
export default function EnrollForm({
  reference,
  price,
  maxInstallments,
  intervalDays,
  methods,
  walletBalance,
}: {
  reference: string;
  // The course price: before VAT, VAT and total.
  price: { subtotal: Money; vat: Money; total: Money };
  maxInstallments: number;
  intervalDays: number;
  methods: AcademyPayChoice[];
  walletBalance: Money | null;
}) {
  const t = useTranslations("Pages.MyCourses.enroll");
  const money = useMoney();
  const router = useRouter();
  const id = useId();
  const [count, setCount] = useState(1);
  const [method, setMethod] = useState<AcademyPayChoice | null>(
    methods[0] ?? null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useIdempotencyKey();
  const changed = () => {
    idempotencyKey.reset();
    setError(null);
  };

  const { currency } = price.total;
  const { first, rest } = split(price.total.amount, count);
  const firstDue: Money = { amount: first, currency };
  const walletShort = isWalletShort(method, walletBalance, firstDue);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!method || walletShort) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await enrollFromApplication(
        reference,
        { installments: count, paymentMethod: method },
        idempotencyKey.get(),
      );
      if (!result.ok) {
        setError(result.message);
        // already_enrolled: the page shows the enrollment.
        router.refresh();
        return;
      }
      const enrollment = result.data;
      const checkout = enrollment.installments[0]?.checkout;
      if (method === "online" && checkout?.status === "pending") {
        window.location.assign(checkout.url);
        return;
      }
      // A transfer is sent from the enrollment's page: the details and the
      // receipt upload are there.
      toast.success(t(method === "bank_transfer" ? "doneTransfer" : "done"));
      router.push(enrollmentHref(enrollment.reference));
    } finally {
      setSubmitting(false);
    }
  };

  const setInstallments = (next: number) => {
    setCount(Math.min(maxInstallments, Math.max(1, next)));
    changed();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {maxInstallments > 1 && (
        <div className="flex flex-col gap-2">
          <p id={`${id}-count`} className="text-[14px] font-bold">
            {t("installments")}
          </p>
          <div
            role="group"
            aria-labelledby={`${id}-count`}
            className="flex items-center gap-3"
          >
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("fewer")}
              disabled={count <= 1 || submitting}
              onClick={() => setInstallments(count - 1)}
              className="size-11 cursor-pointer rounded-xl"
            >
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <output
              aria-live="polite"
              className="min-w-10 text-center font-big-shoulders text-[26px] font-extrabold"
            >
              {count}
            </output>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("more")}
              disabled={count >= maxInstallments || submitting}
              onClick={() => setInstallments(count + 1)}
              className="size-11 cursor-pointer rounded-xl"
            >
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="text-[13px] text-foreground-2">
            {t("installmentsHint", { max: maxInstallments, days: intervalDays })}
          </p>
        </div>
      )}

      <dl className="flex flex-col gap-2.5 rounded-xl border border-border bg-background/40 p-4 text-[14px]">
        <DetailRow
          label={t("subtotal")}
          value={money(price.subtotal.amount, currency)}
        />
        {price.vat.amount > 0 && (
          <DetailRow label={t("vat")} value={money(price.vat.amount, currency)} />
        )}
        <DetailRow
          label={t("total")}
          value={money(price.total.amount, currency)}
        />
        <Separator />
        {count > 1 && (
          <DetailRow
            label={t("later", { count: count - 1 })}
            value={money(rest, currency)}
          />
        )}
        <div className="flex justify-between gap-4 text-[16px] font-bold">
          <dt>{t("dueNow")}</dt>
          <dd className="text-end text-primary">{money(first, currency)}</dd>
        </div>
      </dl>

      <PaymentMethodPicker
        id={`${id}-method`}
        methods={methods}
        value={method}
        onChange={(next) => {
          setMethod(next);
          changed();
        }}
        walletBalance={walletBalance}
        total={firstDue}
      />

      <FormError message={error} />

      <SubmitBtn
        disabled={!method || walletShort}
        loading={submitting}
        loadingLabel={t("submitting")}
        className="h-12 rounded-2xl text-[15px] font-semibold"
      >
        {method === "pay_at_desk"
          ? t("submitDesk")
          : method === "bank_transfer"
            ? t("submitTransfer")
            : t("submit", { amount: money(first, currency) })}
      </SubmitBtn>
    </form>
  );
}
