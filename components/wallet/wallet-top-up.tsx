"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { topUpWallet } from "@/lib/api/wallet";
import type { Wallet } from "@/types/wallet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useMoney } from "@/components/booking/use-money";
import { cardClassName, cardTitleClassName, chipClassName } from "./wallet-ui";

// Top-up by card once the API offers it (top_up.methods has "card", EFA-112);
// until then staff record top-ups at the desk and this card says so.
export default function WalletTopUp({ topUp }: { topUp: Wallet["top_up"] }) {
  const t = useTranslations("Pages.Wallet.topUp");
  const money = useMoney();
  const { min, max, presets, methods } = topUp;
  const currency = min.currency;
  const range = t("range", {
    min: money(min.amount, currency),
    max: money(max.amount, currency),
  });

  // AED as typed; the API takes fils.
  const [aed, setAed] = useState(
    presets[0] ? String(presets[0].amount / 100) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fils = Math.round(Number(aed) * 100);
  const valid =
    aed !== "" && Number.isFinite(fils) && fils >= min.amount && fils <= max.amount;

  if (!methods.includes("card")) {
    return (
      <section className={cardClassName}>
        <h2 className={cardTitleClassName}>{t("title")}</h2>
        <p className="text-[14px] text-foreground-2">{t("deskNote")}</p>
        <p className="text-[13px] text-foreground-2">{range}</p>
      </section>
    );
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) {
      setError(
        t("outOfRange", {
          min: money(min.amount, currency),
          max: money(max.amount, currency),
        }),
      );
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await topUpWallet(fils);
      // The gateway's page; it sends the member back to /wallet?checkout=.
      if (result.ok) window.location.assign(result.data.url);
      else setError(result.message);
    });
  };

  return (
    <section className={cardClassName}>
      <h2 className={cardTitleClassName}>{t("title")}</h2>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {presets.length > 0 && (
          <div
            role="group"
            aria-label={t("presetsLabel")}
            className="flex flex-wrap gap-2"
          >
            {presets.map((preset) => {
              const active = preset.amount === fils;
              return (
                <button
                  key={preset.amount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAed(String(preset.amount / 100));
                    setError(null);
                  }}
                  className={cn(
                    chipClassName,
                    active && "border-primary bg-primary/10 text-primary",
                  )}
                >
                  <span dir="ltr">{money(preset.amount, preset.currency)}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="top-up-amount" className="text-[13px]">
            {t("amountLabel")}
          </Label>
          <Input
            id="top-up-amount"
            type="number"
            inputMode="decimal"
            min={min.amount / 100}
            max={max.amount / 100}
            step="0.01"
            dir="ltr"
            value={aed}
            aria-invalid={Boolean(error)}
            aria-describedby="top-up-help"
            onChange={(event) => {
              setAed(event.target.value);
              setError(null);
            }}
            className="h-11 max-w-60 rounded-xl"
          />
          <p
            id="top-up-help"
            className={cn(
              "text-[13px]",
              error ? "text-destructive" : "text-foreground-2",
            )}
            role={error ? "alert" : undefined}
          >
            {error ?? range}
          </p>
        </div>

        <Button
          type="submit"
          disabled={pending}
          className="h-11 self-start rounded-xl px-5 font-semibold"
        >
          {pending && <Spinner />}
          {valid ? t("submit", { amount: money(fils, currency) }) : t("submitIdle")}
        </Button>
      </form>
    </section>
  );
}
