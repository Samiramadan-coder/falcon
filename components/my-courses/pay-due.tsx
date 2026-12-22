"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Money } from "@/types/fleet";
import type { BusinessSettings } from "@/types/business-settings";
import type { InstallmentPayMethod } from "@/types/academy";
import { payApplicationFee, payInstallment } from "@/lib/api/academy";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "@/components/booking/use-money";
import PaymentMethodPicker, {
  isWalletShort,
} from "@/components/academy/payment-method-picker";
import BankTransferForm from "./bank-transfer-form";

// What's being paid: an application's approval fee, or an enrollment's next
// installment.
export type DueTarget =
  | { kind: "fee"; reference: string }
  | { kind: "installment"; reference: string; number: number };

// Pays what's due now, from the wallet or by card, or (an installment only)
// by bank transfer. The wallet pays at once and the page reloads; a card goes
// to the gateway, which sends the customer back here with ?checkout=; a
// transfer sends the receipt and waits for Finance.
export default function PayDue({
  target,
  methods,
  initialMethod,
  walletBalance,
  total,
  bank = null,
}: {
  target: DueTarget;
  methods: InstallmentPayMethod[];
  // Picked at first when offered, e.g. the method chosen when enrolling.
  initialMethod?: InstallmentPayMethod | null;
  walletBalance: Money | null;
  total: Money;
  // The bank details, needed when methods offer bank_transfer.
  bank?: BusinessSettings["payments"] | null;
}) {
  const t = useTranslations("Pages.MyCourses.pay");
  const money = useMoney();
  const router = useRouter();
  const id = useId();
  // A transfer needs the bank details to show.
  const offered = methods.filter(
    (item) =>
      item !== "bank_transfer" || (target.kind === "installment" && bank),
  );
  const [method, setMethod] = useState<InstallmentPayMethod | null>(
    initialMethod && offered.includes(initialMethod)
      ? initialMethod
      : (offered[0] ?? null),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useIdempotencyKey();

  if (!offered.length) {
    return <p className="text-[14px] text-foreground-2">{t("deskOnly")}</p>;
  }

  const walletShort = isWalletShort(method, walletBalance, total);

  const pay = async () => {
    if (!method || method === "bank_transfer" || walletShort) return;
    setSubmitting(true);
    setError(null);
    try {
      const result =
        target.kind === "fee"
          ? await payApplicationFee(target.reference, method, idempotencyKey.get())
          : await payInstallment(
              target.reference,
              target.number,
              method,
              idempotencyKey.get(),
            );
      if (!result.ok) {
        setError(result.message);
        idempotencyKey.reset();
        // It may have been paid at the desk meanwhile.
        router.refresh();
        return;
      }
      const checkout =
        "installments" in result.data
          ? result.data.installments.find(
              (installment) =>
                target.kind === "installment" &&
                installment.number === target.number,
            )?.checkout
          : result.data.checkout;
      if (method === "online" && checkout?.status === "pending") {
        window.location.assign(checkout.url);
        return;
      }
      toast.success(t("paid"));
      idempotencyKey.reset();
      // Paying from the wallet already reloaded the page's data.
      if (method !== "wallet") router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PaymentMethodPicker
        id={id}
        methods={offered}
        value={method}
        onChange={(next) => {
          setMethod(next as InstallmentPayMethod);
          idempotencyKey.reset();
          setError(null);
        }}
        walletBalance={walletBalance}
        total={total}
      />
      {method === "bank_transfer" && target.kind === "installment" && bank ? (
        <BankTransferForm
          reference={target.reference}
          number={target.number}
          total={total}
          bank={bank}
        />
      ) : (
        <>
          <FormError message={error} />
          <SubmitBtn
            type="button"
            onClick={pay}
            disabled={!method || walletShort}
            loading={submitting}
            loadingLabel={t("paying")}
            className="h-11 rounded-xl text-[15px] font-semibold"
          >
            {t("action", { amount: money(total.amount, total.currency) })}
          </SubmitBtn>
        </>
      )}
    </div>
  );
}
