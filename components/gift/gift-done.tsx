"use client";

import { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Gift } from "@/types/gift";
import { useMoney } from "@/components/booking/use-money";
import { useGiftLabel } from "./use-gift-label";

// YYYY-MM-DD read as a local date, so it doesn't shift a day in any zone.
const fromIsoDate = (date: string) => new Date(`${date}T00:00:00`);

// The bought voucher as the API returns it: code, what it is, what was paid,
// and when it is emailed.
export default function GiftDone({
  gift,
  onAnother,
}: {
  gift: Gift;
  onAnother: () => void;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const money = useMoney();
  const label = useGiftLabel();
  const [copied, setCopied] = useState(false);

  const formatDate = (date: string) =>
    format.dateTime(fromIsoDate(date), { dateStyle: "medium" });
  const code = gift.code ?? "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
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
          {code}
        </p>
        <p className="text-[15px] text-foreground-2">
          {t("Pages.GiftAFlight.done.validUntil", {
            gift: label.gift(gift),
            date: formatDate(gift.expires_on),
          })}
        </p>
        {gift.price && (
          <p className="text-[15px] text-foreground-2">
            {t("Pages.GiftAFlight.done.paid", {
              total: money(gift.price.total.amount, gift.price.total.currency),
            })}
          </p>
        )}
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
          {gift.status === "scheduled"
            ? t("Pages.GiftAFlight.done.emailNote", {
                email: gift.recipient.email,
                date: formatDate(gift.send_on),
              })
            : t("Pages.GiftAFlight.done.emailSent", {
                email: gift.recipient.email,
              })}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onAnother}
          className="inline-flex h-14 w-fit cursor-pointer items-center rounded-full bg-primary px-8 text-[16px] font-bold text-primary-foreground transition-[filter] hover:brightness-110"
        >
          {t("Pages.GiftAFlight.done.another")}
        </button>
        <Link
          href="/my-gifts"
          className="text-[15px] font-semibold text-primary underline underline-offset-4 hover:no-underline"
        >
          {t("Pages.GiftAFlight.done.myGifts")}
        </Link>
      </div>
    </div>
  );
}
