"use client";

import { useTranslations } from "next-intl";
import type { Checkout } from "@/types/wallet";
import { useMoney } from "@/components/booking/use-money";
import CheckoutNotice from "@/components/reusable/checkout-notice";

// Where a card top-up stands after the gateway sent the member back to
// /wallet?checkout={id}; the balance updates once it's paid.
export default function WalletCheckoutNotice({
  checkout,
}: {
  checkout: Checkout;
}) {
  const t = useTranslations("Pages.Wallet.checkout");
  const money = useMoney();

  return (
    <CheckoutNotice
      checkout={checkout}
      text={{
        paid: t("paid", {
          amount: money(checkout.amount.amount, checkout.amount.currency),
        }),
        pending: t("pending"),
        failed: checkout.failure
          ? t("failed", { reason: checkout.failure.message })
          : t("failedGeneric"),
      }}
    />
  );
}
