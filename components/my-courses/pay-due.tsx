"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Money } from "@/types/fleet";
import type { AcademyPayChoice } from "@/types/academy";
import { payApplicationFee, payInstallment } from "@/lib/api/academy";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "@/components/booking/use-money";
import PaymentMethodPicker, {
  isWalletShort,
} from "@/components/academy/payment-method-picker";

type OnlineMethod = Exclude<AcademyPayChoice, "pay_at_desk">;

// What's being paid: an application's approval fee, or an enrollment's next
// installment.
export type DueTarget =
  | { kind: "fee"; reference: string }
  | { kind: "installment"; reference: string; number: number };

// Pays what's due now, from the wallet or by card. The wallet pays at once
// and the page reloads; a card goes to the gateway, which sends the
// customer back here with ?checkout=.
export default function PayDue({
  target,
  methods,
  walletBalance,
  total,
}: {
  target: DueTarget;
  methods: OnlineMethod[];
  walletBalance: Money | null;
  total: Money;
}) {
  const t = useTranslations("Pages.MyCourses.pay");
  const money = useMoney();
  const router = useRouter();
  const id = useId();
  const [method, setMethod] = useState<OnlineMethod | null>(methods[0] ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useIdempotencyKey();

  if (!methods.length) {
    return <p className="text-[14px] text-foreground-2">{t("deskOnly")}</p>;
  }

  const walletShort = isWalletShort(method, walletBalance, total);

  const pay = async () => {
    if (!method || walletShort) return;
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
        methods={methods}
        value={method}
        onChange={(next) => {
          setMethod(next as OnlineMethod);
          idempotencyKey.reset();
          setError(null);
        }}
        walletBalance={walletBalance}
        total={total}
      />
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
    </div>
  );
}
