"use client";

import { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { formatAmount } from "@/lib/utils";
import { getScenicFlight } from "@/constants/flights";
import { todayIso, type GiftValues } from "@/lib/validations/gift";
import type { CreatedGift } from "@/lib/api/gift";

export default function GiftDone({
  values,
  gift,
  onAnother,
}: {
  values: GiftValues;
  gift: CreatedGift;
  onAnother: () => void;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const [copied, setCopied] = useState(false);

  const formatDate = (date: Date) =>
    format.dateTime(date, { dateStyle: "medium" });
  const deliverOn =
    values.deliveryMode === "date" ? values.deliverOn : todayIso();
  const description =
    values.type === "value"
      ? t("Pages.GiftAFlight.summary.valueVoucher", {
          amount: formatAmount(values.amountAed),
        })
      : `${t(`ScenicFlights.${getScenicFlight(values.flightKey).key}.name`)} · ${t(
          "Pages.GiftAFlight.seats",
          { count: values.seats },
        )}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(gift.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <section
        aria-labelledby="gift-code-heading"
        className="flex flex-col gap-3 rounded-[28px] border border-primary/60 bg-card p-6 md:p-8"
      >
        <h2 id="gift-code-heading" className="text-[15px] text-foreground-2">
          {t("Pages.GiftAFlight.done.codeHeading")}
        </h2>
        <p
          dir="ltr"
          className="text-start font-big-shoulders text-[40px] font-extrabold leading-none text-primary rtl:text-right"
        >
          {gift.code}
        </p>
        <p className="text-[15px] text-foreground-2">
          {t("Pages.GiftAFlight.done.validUntil", {
            gift: description,
            date: formatDate(gift.expiresAt),
          })}
        </p>
      </section>

      <button
        type="button"
        onClick={copy}
        className="inline-flex h-13 w-fit cursor-pointer items-center gap-2 rounded-full border border-border px-6 text-[15px] font-bold transition-colors hover:border-primary"
      >
        {copied ? (
          <Check className="size-4.5" aria-hidden="true" />
        ) : (
          <Copy className="size-4.5" aria-hidden="true" />
        )}
        <span aria-live="polite">
          {copied
            ? t("Pages.GiftAFlight.done.copied")
            : t("Pages.GiftAFlight.done.copy")}
        </span>
      </button>

      <div className="flex gap-3 rounded-[20px] border border-border bg-card p-4">
        <Info
          className="mt-0.5 size-4.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p className="text-[14px] leading-relaxed text-foreground-2">
          {t("Pages.GiftAFlight.done.emailNote", {
            email: values.recipientEmail,
            date: formatDate(new Date(`${deliverOn}T00:00:00`)),
          })}
        </p>
      </div>

      <button
        type="button"
        onClick={onAnother}
        className="inline-flex h-14 w-fit cursor-pointer items-center rounded-full bg-primary px-8 text-[16px] font-bold text-primary-foreground transition-[filter] hover:brightness-110"
      >
        {t("Pages.GiftAFlight.done.another")}
      </button>
    </div>
  );
}
