"use client";

import { useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";
import { redeemBookHref, redeemHref } from "@/lib/company-voucher";
import { redeemVoucherCredit } from "@/lib/api/company-vouchers";
import { useMoney } from "@/components/booking/use-money";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import SubmitBtn from "@/components/reusable/submit-btn";
import type { VoucherLookup } from "@/types/company-voucher";

const states = [
  "ready",
  "booked",
  "used",
  "expired",
  "not_active",
  "void",
] as const;

const stateClassName: Partial<Record<(typeof states)[number], string>> = {
  ready: "bg-emerald-500/12 text-emerald-400",
  booked: "bg-primary/12 text-primary",
  used: "bg-sky-500/12 text-sky-400",
  expired: "bg-destructive/12 text-destructive",
  void: "bg-destructive/12 text-destructive",
};

const actionClassName = cn(
  buttonVariants(),
  "h-12 w-fit rounded-full px-6 text-[15px] font-bold",
);

// A company voucher that was looked up: what it is for, whether it can still
// be used, and the way on (book the flight, or add the credit to the wallet).
export default function CompanyVoucherCard({
  voucher,
  signedIn,
  onAnother,
}: {
  voucher: VoucherLookup;
  signedIn: boolean;
  onAnother: () => void;
}) {
  const t = useTranslations("Pages.GiftRedeem");
  const tCommon = useTranslations("Auth.Common");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string>();

  // A state added to the API later reads as one that can't be used.
  const state = states.find((item) => item === voucher.state) ?? "not_active";
  const isCredit = voucher.kind === "wallet_credit";
  const expiresOn = formatDate(format, voucher.expires_on, {
    dateStyle: "medium",
  });
  const title = voucher.credit
    ? t("company.credit", {
        amount: money(voucher.credit.amount, voucher.credit.currency),
      })
    : (voucher.product?.name[locale] ?? voucher.code);

  const addToWallet = async () => {
    setAdding(true);
    setError(undefined);
    const result = await redeemVoucherCredit(voucher.code).catch(() => null);
    setAdding(false);
    if (!result?.ok) {
      setError(result?.message ?? tCommon("genericError"));
      return;
    }
    setAdded(true);
  };

  return (
    <section
      aria-labelledby="company-voucher-title"
      className="flex min-w-0 flex-col gap-5 rounded-[26px] border border-border bg-card p-6"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] font-semibold text-primary">
            {voucher.company
              ? t("company.from", { company: voucher.company.name })
              : t("company.label")}
          </p>
          {!added && (
            <Badge
              className={cn(
                "h-6 px-2.5 text-[13px]",
                stateClassName[state] ?? "bg-foreground/10 text-foreground-2",
              )}
            >
              {t(`company.states.${state}.title`)}
            </Badge>
          )}
        </div>
        <h2
          id="company-voucher-title"
          className="font-big-shoulders text-[30px] font-extrabold leading-tight rtl:leading-[1.3]"
        >
          {title}
        </h2>
        <p dir="ltr" className="font-mono text-[14px] text-foreground-2 rtl:text-end">
          {voucher.code}
        </p>
        {!isCredit && voucher.duration_minutes !== null && (
          <p className="text-[14px] text-foreground-2">
            {t("company.flight", { minutes: voucher.duration_minutes })}
          </p>
        )}
      </div>

      <p
        role="status"
        className="flex items-start gap-2.5 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]"
      >
        {added && (
          <CircleCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
        )}
        {added
          ? t("valueDone")
          : state === "ready"
            ? t(isCredit ? "company.readyCredit" : "company.readyFlight", {
                date: expiresOn,
              })
            : t(`company.states.${state}.text`, { date: expiresOn })}
      </p>

      {error && (
        <p role="alert" className="text-[14px] text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {added ? (
          <Link href="/wallet" className={actionClassName}>
            {t("toWallet")}
          </Link>
        ) : state !== "ready" ? null : !isCredit ? (
          // A guest is sent to sign in on the way, and back to the booking.
          <Link href={redeemBookHref(voucher.code)} className={actionClassName}>
            {t(signedIn ? "company.book" : "company.signInToBook")}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        ) : signedIn ? (
          <SubmitBtn
            type="button"
            loading={adding}
            onClick={addToWallet}
            className="h-12 w-fit px-6 text-[15px]"
          >
            {t("company.addToWallet")}
          </SubmitBtn>
        ) : (
          <Link
            href={{
              pathname: SIGN_IN_PATH,
              query: callbackQuery(redeemHref(voucher.code)),
            }}
            className={actionClassName}
          >
            {t("signIn")}
          </Link>
        )}
        <button
          type="button"
          onClick={onAnother}
          className="cursor-pointer text-[15px] font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("another")}
        </button>
      </div>
    </section>
  );
}
