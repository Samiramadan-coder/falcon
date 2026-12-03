"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn, formatAmount } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { getGiftPricing } from "@/lib/gift-pricing";
import type { GiftRouteOption } from "@/types/gift";
import { ArrowLeft, Info, Wallet } from "lucide-react";
import type { GiftValues } from "@/lib/validations/gift";
import { vatRate } from "@/lib/business-settings-shared";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "@/components/booking/use-money";
import { useWalletBalance } from "@/hooks/use-wallet-balance";
import { Button, buttonVariants } from "@/components/ui/button";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useFeatures } from "@/components/reusable/site-config-provider";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";

const noteClassName =
  "flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]";

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={cn(strong ? "font-bold" : "text-foreground-2")}>
        {label}
      </dt>
      <dd
        className={cn(
          strong
            ? "font-big-shoulders text-[26px] font-extrabold"
            : "font-bold",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className={noteClassName}>
      <Info
        className="mt-0.5 size-4 shrink-0 text-primary"
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}

// The payment step: what is being bought, the total, and paying it from the
// wallet, the only method until online payment exists (EFA-112). Signed-out
// visitors sign in first.
export default function GiftSummary({
  values,
  route,
  signedIn,
  paying,
  error,
  onBack,
  onPay,
}: {
  values: GiftValues;
  route: GiftRouteOption | undefined;
  signedIn: boolean;
  paying: boolean;
  error?: string;
  onBack: () => void;
  onPay: () => void;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const settings = useBusinessSettings();
  const { isFeatureOn } = useFeatures();
  const walletOn = isFeatureOn("wallet");
  const { state: wallet, reload: reloadWallet } = useWalletBalance(
    signedIn && walletOn,
  );
  // A failed payment may mean the balance changed since the step opened.
  useEffect(() => {
    if (error && signedIn && walletOn) reloadWallet();
    // Only when a new error comes in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  const pricing = getGiftPricing(values, route, {
    vatRate: vatRate(settings),
    pricesIncludeVat: settings.tax.prices_include_vat,
  });
  // Whole dirhams show without decimals, VAT keeps its fils.
  const price = (amount: number) =>
    t("Pages.GiftAFlight.price", {
      amount: formatAmount(amount, Number.isInteger(amount) ? 0 : 2),
    });
  const total = price(pricing.total);

  const balance = wallet.status === "ready" ? wallet.balance : null;
  const walletCovers =
    !!balance && balance.amount >= Math.round(pricing.total * 100);

  const description =
    values.type === "value"
      ? t("Pages.GiftAFlight.summary.valueVoucher", {
          amount: formatAmount(values.amountAed),
        })
      : `${route?.name[locale] ?? ""} · ${t("Pages.GiftAFlight.seats", {
          count: values.seats,
        })}`;

  const payment = !signedIn ? (
    <div className="flex flex-col items-start gap-4">
      <Note>{t("Pages.GiftAFlight.summary.signInNote")}</Note>
      <Link
        href={{ pathname: SIGN_IN_PATH, query: callbackQuery("/gift") }}
        className={cn(
          buttonVariants(),
          "h-14 rounded-full px-8 text-[16px] font-bold hover:brightness-110",
        )}
      >
        {t("Pages.GiftAFlight.summary.signIn")}
      </Link>
    </div>
  ) : !walletOn ? (
    <Note>{t("Pages.GiftAFlight.summary.walletOff")}</Note>
  ) : (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-3 rounded-[14px] border border-primary bg-primary/10 p-3.5">
        <Wallet
          className="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[15px] font-bold">
            {t("Pages.GiftAFlight.summary.fromWallet")}
          </span>
          <span className="text-[13px] text-foreground-2">
            {wallet.status === "loading"
              ? t("Pages.Booking.payment.wallet.loading")
              : wallet.status === "error"
                ? t("Pages.Booking.payment.wallet.unavailable")
                : t("Pages.Booking.payment.wallet.balance", {
                    balance: money(
                      wallet.balance.amount,
                      wallet.balance.currency,
                    ),
                  })}
          </span>
        </div>
      </div>

      {wallet.status === "error" && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
        >
          <p>{t("Pages.Booking.payment.wallet.error")}</p>
          <Button
            type="button"
            variant="outline"
            onClick={reloadWallet}
            className="cursor-pointer rounded-full"
          >
            {t("Pages.Booking.form.retry")}
          </Button>
        </div>
      )}
      {balance && !walletCovers && (
        <Note>
          {t.rich("Pages.GiftAFlight.summary.walletTooLow", {
            balance: money(balance.amount, balance.currency),
            total,
            topUp: (chunks) => (
              <Link
                href="/wallet"
                className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </Note>
      )}
    </div>
  );

  return (
    <form
      className="flex min-w-0 flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (walletCovers) onPay();
      }}
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit cursor-pointer items-center gap-2 text-[15px] font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t("Pages.GiftAFlight.summary.back")}
      </button>

      <section
        aria-labelledby="gift-summary"
        className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8"
      >
        <h2 id="gift-summary" className="text-[22px] font-bold">
          {t("Pages.GiftAFlight.summary.title")}
        </h2>
        <p className="text-[15px] text-foreground-2">
          {description} ·{" "}
          {t("Pages.GiftAFlight.summary.for", { name: values.recipientName })}
        </p>

        <dl className="flex flex-col gap-3 text-[15px]">
          {values.type === "experience" ? (
            <>
              <Row
                label={t("Pages.GiftAFlight.summary.seatLine", {
                  seats: t("Pages.GiftAFlight.seats", { count: values.seats }),
                  price: price(pricing.unitAed),
                })}
                value={price(pricing.subtotal)}
              />
              <Row
                label={t("Pages.GiftAFlight.summary.vat", {
                  rate: settings.tax.vat_rate_percent,
                })}
                value={price(pricing.vat)}
              />
            </>
          ) : (
            <Row
              label={t("Pages.GiftAFlight.summary.valueNoVat")}
              value={price(pricing.subtotal)}
            />
          )}
          <div className="border-t border-border pt-3">
            <Row
              strong
              label={t("Pages.GiftAFlight.summary.total")}
              value={total}
            />
          </div>
        </dl>

        <p className="text-[14px] text-foreground-2/80">
          {values.deliveryMode === "date"
            ? t("Pages.GiftAFlight.summary.deliveredOn", {
                date: format.dateTime(
                  new Date(`${values.deliverOn}T00:00:00`),
                  { dateStyle: "medium" },
                ),
              })
            : t("Pages.GiftAFlight.summary.sentNow")}
        </p>
      </section>

      <section
        aria-labelledby="gift-payment"
        className="flex flex-col gap-4 rounded-[28px] border border-border bg-card p-6 md:p-8"
      >
        <h2 id="gift-payment" className="text-[22px] font-bold">
          {t("Pages.GiftAFlight.summary.payment")}
        </h2>
        {payment}
      </section>

      <FieldError className="text-[15px]" errors={[{ message: error }]} />

      {signedIn && walletOn && (
        <SubmitBtn
          loading={paying}
          disabled={!walletCovers}
          label={t("Pages.GiftAFlight.summary.pay", { amount: total })}
          loadingLabel={t("Pages.GiftAFlight.summary.processing")}
          className="h-14 px-8 text-[16px] hover:brightness-110 sm:w-fit"
        />
      )}
    </form>
  );
}
