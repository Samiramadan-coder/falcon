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
import { cardClassName, cardTitleClassName, useNumber } from "./wallet-ui";

// Top-up by card once the API offers it (top_up.methods has "card", EFA-112);
// until then staff record top-ups at the desk and this card says so. The card
// itself is entered on the gateway's page, never here.
export default function WalletTopUp({ topUp }: { topUp: Wallet["top_up"] }) {
  const t = useTranslations("Pages.Wallet.topUp");
  const money = useMoney();
  const number = useNumber();
  const { min, max, presets, methods } = topUp;
  const currency = min.currency;
  const range = t("range", {
    min: money(min.amount, currency),
    max: money(max.amount, currency),
  });

  // A picked preset (fils), unless the member types their own amount (AED;
  // the API takes fils).
  const [preset, setPreset] = useState<number | null>(
    presets[0]?.amount ?? null,
  );
  const [custom, setCustom] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fils = custom !== "" ? Math.round(Number(custom) * 100) : preset;
  const valid =
    fils !== null &&
    Number.isFinite(fils) &&
    fils >= min.amount &&
    fils <= max.amount;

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
    if (!valid || fils === null) {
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
        <div className="flex flex-col gap-2.5">
          <Label htmlFor="top-up-amount" className="text-[13px]">
            {t("amountLabel")}
          </Label>
          {presets.length > 0 && (
            <div
              role="group"
              aria-label={t("presetsLabel")}
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            >
              {presets.map((option) => {
                const active = custom === "" && option.amount === preset;
                return (
                  <button
                    key={option.amount}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setPreset(option.amount);
                      setCustom("");
                      setError(null);
                    }}
                    className={cn(
                      "h-11 cursor-pointer rounded-xl border border-border bg-background/60 text-[14px] font-semibold transition-colors hover:border-primary/50",
                      active && "border-primary bg-primary/10 text-primary",
                    )}
                  >
                    <span dir="ltr">{number(option.amount / 100)}</span>
                  </button>
                );
              })}
            </div>
          )}
          <Input
            id="top-up-amount"
            type="number"
            inputMode="decimal"
            min={min.amount / 100}
            max={max.amount / 100}
            step="0.01"
            value={custom}
            placeholder={t("customPlaceholder", { currency })}
            aria-invalid={Boolean(error)}
            aria-describedby="top-up-help"
            onChange={(event) => {
              setCustom(event.target.value);
              setError(null);
            }}
            className="h-12 rounded-xl bg-background/60"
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
          className="h-12 w-full rounded-xl font-semibold"
        >
          {pending && <Spinner />}
          {valid && fils !== null
            ? t("submit", { amount: money(fils, currency) })
            : t("submitIdle")}
        </Button>
      </form>
    </section>
  );
}
