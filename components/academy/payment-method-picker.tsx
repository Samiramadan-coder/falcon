"use client";

import { Building2, CreditCard, Landmark, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import type { AcademyPayChoice } from "@/types/academy";
import { useMoney } from "@/components/booking/use-money";

const icons = {
  wallet: Wallet,
  online: CreditCard,
  bank_transfer: Landmark,
  pay_at_desk: Building2,
} as const;

// Wallet, card, bank transfer or the club's desk, as radio cards. Under the wallet: its
// balance, and a warning when it can't cover `total`.
export default function PaymentMethodPicker({
  id,
  methods,
  value,
  onChange,
  walletBalance,
  total,
}: {
  id: string;
  methods: readonly AcademyPayChoice[];
  value: AcademyPayChoice | null;
  onChange: (method: AcademyPayChoice) => void;
  walletBalance: Money | null;
  // What this payment takes from the wallet.
  total: Money;
}) {
  const t = useTranslations("Pages.Academy.payment");
  const money = useMoney();
  const walletShort = isWalletShort(value, walletBalance, total);

  return (
    <div className="flex flex-col gap-2.5">
      <p id={`${id}-label`} className="text-[14px] font-bold">
        {t("method")}
      </p>
      {methods.length ? (
        <div
          role="radiogroup"
          aria-labelledby={`${id}-label`}
          className={cn(
            "grid gap-2.5",
            methods.length === 2 || methods.length === 4
              ? "grid-cols-2"
              : "sm:grid-cols-3",
          )}
        >
          {methods.map((method) => {
            const Icon = icons[method];
            const active = method === value;
            return (
              <button
                key={method}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange(method)}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-border bg-background/60 px-3.5 py-3 text-start transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary",
                  active && "border-primary bg-primary/10",
                )}
              >
                <span
                  className={cn(
                    "flex items-center gap-2 text-[14px] font-semibold",
                    active && "text-primary",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {t(`methods.${method}`)}
                </span>
                {method === "wallet" && walletBalance && (
                  <span className="text-[12px] text-foreground-2">
                    {t("walletBalance", {
                      amount: money(
                        walletBalance.amount,
                        walletBalance.currency,
                      ),
                    })}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-[14px] text-foreground-2">{t("noMethod")}</p>
      )}
      {value === "online" && (
        <p className="text-[13px] text-foreground-2">{t("cardNote")}</p>
      )}
      {value === "bank_transfer" && (
        <p className="text-[13px] text-foreground-2">{t("transferNote")}</p>
      )}
      {value === "pay_at_desk" && (
        <p className="text-[13px] text-foreground-2">{t("deskNote")}</p>
      )}
      {walletShort && (
        <p role="alert" className="text-[13px] text-destructive">
          {t("walletShort")}
        </p>
      )}
    </div>
  );
}

// Whether the wallet can't cover `total`; the API refuses it too
// (wallet_insufficient_balance), this only saves the round trip.
export const isWalletShort = (
  method: AcademyPayChoice | null,
  walletBalance: Money | null,
  total: Money,
) =>
  method === "wallet" &&
  walletBalance !== null &&
  walletBalance.amount < total.amount;
