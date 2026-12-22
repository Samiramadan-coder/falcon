"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import {
  Banknote,
  CreditCard,
  Gift,
  Info,
  Timer,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { Booking, SlotHold } from "@/types/bookings";
import {
  createBooking,
  validateCoupon,
  type PaymentMethod,
} from "@/lib/api/bookings";
import { getSlotHold } from "@/lib/api/slot-holds";
import { useWalletBalance } from "@/hooks/use-wallet-balance";
import { useBookingCredits } from "@/hooks/use-booking-credits";
import { findBookingCredit } from "@/lib/gift-credit";
import { todayIso } from "@/lib/validations/gift";
import {
  clearBookingDraft,
  forgetBookingHold,
  saveBookingDraft,
  saveBookingHold,
  useBookingDraft,
} from "@/lib/booking-draft";
import { bookingStepHref } from "@/constants/booking";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { useFeatures } from "@/components/reusable/site-config-provider";
import type { BookingAircraft } from "./booking-form";
import BookingDone from "./booking-done";
import { passengerErrorsFrom } from "./booking-request";
import { useBookingQuote } from "./use-booking-quote";
import { useMoney } from "./use-money";

const cardClassName =
  "flex flex-col gap-4 rounded-[26px] border border-border bg-card p-5 sm:p-6";
const headingClassName =
  "font-big-shoulders text-[30px] font-extrabold leading-tight rtl:leading-[1.3]";
const linkClassName =
  "font-semibold text-primary underline underline-offset-4 hover:no-underline";

// Seconds until the hold runs out, ticking every second in the browser.
const tick = (notify: () => void) => {
  const timer = setInterval(notify, 1000);
  return () => clearInterval(timer);
};
function useSecondsLeft(expiresAt: string | undefined) {
  return useSyncExternalStore(
    tick,
    () =>
      expiresAt
        ? Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000))
        : null,
    () => null,
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[12px] bg-foreground/5 px-3.5 py-3">
      <dt className="text-[12px] text-foreground-2">{label}</dt>
      <dd className="text-[15px] font-bold">{value}</dd>
    </div>
  );
}

function MethodOption({
  icon: Icon,
  title,
  note,
  active,
  disabled,
  onSelect,
}: {
  icon: LucideIcon;
  title: string;
  note: string;
  active: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-[14px] border p-3.5 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:opacity-50",
        active
          ? "border-primary bg-primary/10"
          : "border-border hover:border-foreground/30",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border",
          active ? "border-primary" : "border-foreground-2",
        )}
      >
        {active && <span className="size-2.5 rounded-full bg-primary" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-bold">{title}</span>
        <span className="text-[13px] text-foreground-2">{note}</span>
      </span>
      <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
    </button>
  );
}

// Step 3: the booking summary with the server's price (and an optional
// coupon), how to pay, the terms, and confirm. Confirming turns the hold from
// the review step into a booking (POST /v1/bookings).
// The member's Falcon Points to redeem on this booking, null if unknown.
export type PaymentPoints = {
  balance: number;
  minRedeem: number;
  // Points worth AED 1.
  perAed: number;
} | null;

export default function BookingPayment({
  aircraft,
  points = null,
}: {
  aircraft: BookingAircraft;
  points?: PaymentPoints;
}) {
  const t = useTranslations("Pages.Booking");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const settings = useBusinessSettings();
  const { isFeatureOn } = useFeatures();
  const draft = useBookingDraft(aircraft.basePath);
  const router = useRouter();
  const hold: SlotHold | undefined = draft?.hold;
  const secondsLeft = useSecondsLeft(hold?.expires_at);

  const [coupon, setCoupon] = useState<string>();
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState<string>();
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(
    settings.booking.pay_on_arrival ? "pay_on_arrival" : null,
  );
  // Until the member picks a method, a gift credit for this flight is picked
  // for them.
  const [methodPicked, setMethodPicked] = useState(false);
  const credits = useBookingCredits();
  const [terms, setTerms] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  // Redeem points: ask for the whole balance, the quote says how many apply
  // (never more than the price before VAT).
  const canRedeem = !!points && points.balance >= points.minRedeem;
  const [usePoints, setUsePoints] = useState(false);
  const { state: quote, retry } = useBookingQuote(
    aircraft,
    draft?.values,
    coupon,
    usePoints && canRedeem ? points.balance : undefined,
  );
  // The wallet option follows the wallet feature, like the /wallet page.
  const walletOn = isFeatureOn("wallet");
  const { state: wallet, reload: reloadWallet } = useWalletBalance(walletOn);

  // The saved hold may be stale (released elsewhere, expired early): check it
  // with the server (GET /v1/slot-holds/{id}) and take its expiry. A failed
  // request keeps the saved one; confirming will tell if it's gone.
  const holdId = hold?.id;
  useEffect(() => {
    if (holdId === undefined) return;
    let cancelled = false;
    getSlotHold(holdId).then((result) => {
      if (cancelled || !result.ok) return;
      const fresh = result.data;
      if (!fresh || !fresh.active) forgetBookingHold(aircraft.basePath, holdId);
      else saveBookingHold(aircraft.basePath, fresh);
    });
    return () => {
      cancelled = true;
    };
  }, [aircraft.basePath, holdId]);

  // Checked first: the draft is cleared once booked.
  if (booking) return <BookingDone booking={booking} />;

  // Still reading sessionStorage.
  if (draft === undefined) {
    return <div className="h-96" aria-hidden="true" />;
  }

  const expired = secondsLeft === 0;

  if (!draft || !hold || expired) {
    return (
      <div className="mx-auto flex w-full max-w-180 flex-col items-start gap-4 rounded-[26px] border border-dashed border-border p-8">
        <p className="text-[15px] text-foreground-2">
          {expired ? t("payment.expired") : t("payment.noHold")}
        </p>
        <Link
          href={bookingStepHref(aircraft.basePath, "review")}
          className={linkClassName}
        >
          {t("payment.backToReview")}
        </Link>
      </div>
    );
  }

  const { values } = draft;
  const ready = quote.status === "ready" ? quote.quote : null;
  const price = ready?.price;
  const currency = price?.currency ?? aircraft.hourlyPrice.currency;
  const amount = (value: number) => money(value, currency);
  const total = price ? amount(price.total) : "";
  // Points the quote applies and what they take off (part of price.discount).
  const pointsApplied = usePoints ? (price?.points.applied ?? 0) : 0;
  const pointsValue =
    price && pointsApplied > 0
      ? (price.points.value ??
        Math.round((pointsApplied * 100) / (points?.perAed ?? 100)))
      : 0;
  const pointsReason = usePoints ? (price?.points.reason ?? null) : null;
  const couponDiscount = price ? price.discount - pointsValue : 0;
  const minutes = Math.floor((secondsLeft ?? 0) / 60);
  const seconds = String((secondsLeft ?? 0) % 60).padStart(2, "0");

  // The wallet can pay only once both the balance and the price are known, in
  // the same currency, and the balance covers the whole total: there's no
  // split with another method.
  const balance = wallet.status === "ready" ? wallet.balance : null;
  const walletCovers =
    !!balance &&
    !!price &&
    balance.currency === price.currency &&
    balance.amount >= price.total;
  const walletShort = !!balance && !!price && !walletCovers;
  // A redeemed experience voucher for exactly this flight pays for all of it.
  const credit = findBookingCredit(
    credits,
    {
      trialRoute: aircraft.trial?.route ?? null,
      aircraftId: aircraft.id,
      passengers: values.passengers,
      hours: values.hours,
      withPilot: values.pilot === "with_pilot",
      addOns: values.addOns,
    },
    todayIso(),
  );
  const giftCredit = credit.usable;
  const chosen = !methodPicked && giftCredit ? "gift_credit" : method;
  // A coupon removed after picking the wallet can push the total past the
  // balance, and going back to change the passengers can leave the credit
  // unfit: that method then stops counting as picked.
  const selected =
    (chosen === "wallet" && !walletCovers) ||
    (chosen === "gift_credit" && !giftCredit)
      ? null
      : chosen;
  const creditPays = selected === "gift_credit" && !!giftCredit;
  const walletNote =
    wallet.status === "loading"
      ? t("payment.wallet.loading")
      : wallet.status === "error"
        ? t("payment.wallet.unavailable")
        : walletShort
          ? t("payment.wallet.tooLow")
          : t("payment.wallet.balance", {
              balance: money(wallet.balance.amount, wallet.balance.currency),
            });

  // "450.00 AED × 1 hr" for the flight, "Pilot fee 150.00 AED × 1 hr" for the
  // pilot, the API's own label for anything else (e.g. add-ons).
  const lineLabel = (line: NonNullable<typeof price>["lines"][number]) => {
    // A trial flight: "2 seats × 550.00 AED".
    if (line.key === "seats") {
      return t("summary.seats", {
        count: line.quantity,
        price: amount(line.unit_price),
      });
    }
    const per = t("form.hours", { count: line.quantity });
    if (line.key === "flight") return `${amount(line.unit_price)} × ${per}`;
    if (line.key === "pilot")
      return `${t("summary.pilotFee")} ${amount(line.unit_price)} × ${per}`;
    return line.label[locale];
  };

  const applyCoupon = async () => {
    const code = couponCode.trim();
    if (!code || !price) return;
    setCheckingCoupon(true);
    setCouponError(undefined);
    const result = await validateCoupon({
      code,
      product: aircraft.trial ? "trial" : "hourly",
      amount: price.subtotal,
    });
    setCheckingCoupon(false);

    if (!result.ok) {
      setCouponError(result.message);
    } else if (!result.data.valid) {
      setCouponError(
        result.data.reason === "coupon_not_found"
          ? t("payment.couponNotFound")
          : t("payment.couponInvalid"),
      );
    } else {
      setCoupon(code);
      setCouponOpen(false);
    }
  };

  const confirm = async () => {
    if (!selected) return;
    setConfirming(true);
    const result = await createBooking({
      holdId: hold.id,
      addOns: values.addOns,
      notes: values.notes,
      passengers: values.travellers.map((traveller) => ({
        name: traveller.name,
        idNumber: traveller.idNumber,
        dateOfBirth: traveller.dateOfBirth,
        weightKg: traveller.weightKg ? Number(traveller.weightKg) : null,
      })),
      waiverAccepted: values.waiver,
      paymentMethod: selected,
      giftCreditId: creditPays ? giftCredit.id : undefined,
      coupon: creditPays ? undefined : coupon,
      points: creditPays || !pointsApplied ? undefined : pointsApplied,
    });
    if (!result.ok) {
      setConfirming(false);
      // A passenger the API refused (too young…) is fixed in step 1, where
      // the passengers are: it opens with these values and the error on that
      // passenger. Step 1 gives the hold back once it has them.
      const passengerErrors = passengerErrorsFrom(result);
      if (passengerErrors.length > 0) {
        saveBookingDraft(aircraft.basePath, { values, hold, passengerErrors });
        router.push(bookingStepHref(aircraft.basePath, "details"));
        return;
      }
      toast.error(result.message);
      // The balance may have changed since the step opened.
      if (selected === "wallet") reloadWallet();
      return;
    }
    // A card booking waits for the gateway: open its page, which sends the
    // customer back to the booking (/my-bookings?checkout=). The button keeps
    // its spinner until the page goes.
    const checkoutUrl =
      result.data.status === "pending_payment"
        ? result.data.checkout?.url
        : null;
    if (checkoutUrl) {
      clearBookingDraft(aircraft.basePath);
      window.location.assign(checkoutUrl);
      return;
    }
    setConfirming(false);
    setBooking(result.data);
    clearBookingDraft(aircraft.basePath);
    // The confirm button is at the bottom: bring the confirmation into view.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const methods: {
    key: PaymentMethod;
    icon: LucideIcon;
    title: string;
    note: string;
    available: boolean;
  }[] = [
    // Listed only when the member has a credit for this route or aircraft;
    // greyed out, saying what it is for, while the booking doesn't match it.
    ...(credit.forThisFlight
      ? [
          {
            key: "gift_credit" as const,
            icon: Gift,
            title: t("payment.methods.gift_credit"),
            note: giftCredit
              ? t("payment.giftCredit.covers")
              : t("payment.giftCredit.otherFlight"),
            available: !!giftCredit,
          },
        ]
      : []),
    ...(walletOn
      ? [
          {
            key: "wallet" as const,
            icon: Wallet,
            title: t("payment.methods.wallet"),
            note: walletNote,
            available: walletCovers,
          },
        ]
      : []),
    // Listed only while the dashboard's cardPayments feature is on; the
    // booking would refuse it otherwise (payment_method_unavailable).
    ...(isFeatureOn("cardPayments")
      ? [
          {
            key: "online" as const,
            icon: CreditCard,
            title: t("payment.methods.card"),
            note: t("payment.cardNote"),
            available: true,
          },
        ]
      : []),
    {
      key: "pay_on_arrival",
      icon: Banknote,
      title: t("payment.methods.pay_on_arrival"),
      note: t("payment.atReception"),
      available: settings.booking.pay_on_arrival,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-180 flex-col gap-5">
      <p
        role="timer"
        aria-live="off"
        className="flex items-center gap-2 rounded-[14px] border border-primary/40 bg-primary/10 px-4 py-3 text-[14px]"
      >
        <Timer className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
        {t("payment.heldFor", { time: `${minutes}:${seconds}` })}
      </p>

      <section className={cardClassName}>
        <h2 className={headingClassName}>{t("payment.summary")}</h2>
        <p className="text-[16px] font-bold">
          {aircraft.trial
            ? t("payment.trialName", {
                route: aircraft.trial.name,
                aircraft: aircraft.name,
              })
            : aircraft.name}
        </p>

        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Fact
            label={t("review.date")}
            value={formatDate(format, values.date, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          />
          <Fact label={t("payment.departure")} value={values.time} />
          <Fact
            label={t("review.duration")}
            value={
              aircraft.trial
                ? t("form.minutes", { count: aircraft.trial.minutes })
                : t("form.hours", { count: values.hours })
            }
          />
          <Fact
            label={t("review.passengers")}
            value={String(values.passengers)}
          />
          {/* A trial flight always has a Falcons pilot. */}
          {!aircraft.trial && (
            <Fact
              label={t("review.pilot")}
              value={t(`payment.pilotModes.${values.pilot}`)}
            />
          )}
        </dl>

        {quote.status === "error" ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-[14px] border border-destructive/50 bg-destructive/10 p-4 text-[14px]"
          >
            <p>
              {t("review.quoteError")} {quote.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              className="cursor-pointer rounded-full"
            >
              {t("form.retry")}
            </Button>
          </div>
        ) : (
          <div
            aria-busy={!price || undefined}
            className={cn(
              "flex flex-col text-[14px] transition-opacity",
              !price && "opacity-50",
            )}
          >
            <dl className="flex flex-col gap-3 border-b border-dashed border-border pb-4">
              {price?.lines.map((line) => (
                <div key={line.key} className="flex justify-between gap-4">
                  <dt className="text-foreground-2">{lineLabel(line)}</dt>
                  <dd className="font-semibold">{amount(line.amount)}</dd>
                </div>
              ))}
            </dl>
            <dl className="flex flex-col gap-3 border-b border-border py-4">
              {price && couponDiscount > 0 && (
                <div className="flex justify-between gap-4 text-primary">
                  <dt>{t("summary.discount")}</dt>
                  <dd className="font-semibold">−{amount(couponDiscount)}</dd>
                </div>
              )}
              {pointsValue > 0 && (
                <div className="flex justify-between gap-4 text-primary">
                  <dt>
                    {t("payment.points.line", {
                      count: format.number(pointsApplied),
                    })}
                  </dt>
                  <dd className="font-semibold">−{amount(pointsValue)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-foreground-2">{t("summary.subtotal")}</dt>
                <dd className="font-semibold">
                  {price ? amount(price.subtotal) : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-foreground-2">
                  {t("summary.vat", {
                    rate:
                      price?.vat_rate_percent ?? settings.tax.vat_rate_percent,
                  })}
                </dt>
                <dd className="font-semibold">
                  {price ? amount(price.vat) : "—"}
                </dd>
              </div>
            </dl>
            <div className="flex items-baseline justify-between gap-4 pt-4">
              <span className="text-[15px] font-bold">
                {t("summary.total")}
              </span>
              <span className="font-big-shoulders text-[34px] font-extrabold text-primary">
                {total || "—"}
              </span>
            </div>
          </div>
        )}

        {/* A gift credit can't be combined with a coupon. */}
        {creditPays ? null : coupon ? (
          <p className="flex flex-wrap items-center gap-2 text-[14px]">
            {t("payment.couponApplied", { code: coupon })}
            <button
              type="button"
              onClick={() => setCoupon(undefined)}
              className="cursor-pointer text-primary underline underline-offset-4"
            >
              {t("payment.removeCoupon")}
            </button>
          </p>
        ) : couponOpen ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="booking-coupon" className="sr-only">
              {t("payment.couponLabel")}
            </label>
            <div className="flex gap-2">
              <Input
                id="booking-coupon"
                value={couponCode}
                // Opened by "Have a coupon?", so the code goes straight in.
                autoFocus
                autoComplete="off"
                autoCapitalize="characters"
                placeholder={t("payment.couponLabel")}
                aria-invalid={!!couponError}
                aria-describedby={
                  couponError ? "booking-coupon-error" : undefined
                }
                onChange={(event) => setCouponCode(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    applyCoupon();
                  }
                }}
                className="h-11 rounded-[12px] bg-foreground/5"
              />
              <SubmitBtn
                type="button"
                onClick={applyCoupon}
                loading={checkingCoupon}
                disabled={!couponCode.trim() || !price}
                label={t("payment.applyCoupon")}
                className="h-11 w-auto rounded-[12px] px-5 text-[14px]"
              />
            </div>
            {couponError && (
              <p
                id="booking-coupon-error"
                role="alert"
                className="text-[13px] text-destructive"
              >
                {couponError}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCouponOpen(true)}
            className="w-fit cursor-pointer text-[14px] font-semibold text-primary underline underline-offset-4 hover:no-underline"
          >
            {t("payment.haveCoupon")}
          </button>
        )}

        {/* A gift credit pays for everything: no points with it. */}
        {points && points.balance > 0 && !creditPays && (
          <div className="flex flex-col gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
            <div className="flex items-start gap-3">
              <Checkbox
                id="booking-points"
                checked={usePoints && canRedeem}
                disabled={!canRedeem}
                onCheckedChange={(checked) => setUsePoints(checked === true)}
                className="mt-0.5 size-5"
              />
              <label
                htmlFor="booking-points"
                className={cn(
                  "flex flex-col gap-0.5",
                  canRedeem ? "cursor-pointer" : "opacity-60",
                )}
              >
                <span className="font-semibold">{t("payment.points.use")}</span>
                <span className="text-[13px] text-foreground-2">
                  {t("payment.points.balance", {
                    count: format.number(points.balance),
                    value: money(
                      Math.floor((points.balance * 100) / points.perAed),
                      currency,
                    ),
                  })}
                </span>
              </label>
            </div>
            {!canRedeem ? (
              <p className="text-[13px] text-foreground-2">
                {t("payment.points.belowMinimum", {
                  count: format.number(points.minRedeem),
                })}
              </p>
            ) : pointsValue > 0 ? (
              <p role="status" className="text-[13px] text-primary">
                {t("payment.points.applied", {
                  count: format.number(pointsApplied),
                  value: amount(pointsValue),
                  left: format.number(points.balance - pointsApplied),
                  remaining: points.balance - pointsApplied,
                })}
              </p>
            ) : pointsReason ? (
              <p role="status" className="text-[13px] text-destructive">
                {pointsReason === "points_below_minimum" ||
                pointsReason === "points_insufficient"
                  ? t(`payment.points.reasons.${pointsReason}`)
                  : t("payment.points.notApplied")}
              </p>
            ) : null}
          </div>
        )}
      </section>

      <section className={cardClassName}>
        <h2 className={headingClassName}>{t("payment.method")}</h2>
        <div
          role="radiogroup"
          aria-label={t("payment.method")}
          className={cn(
            "grid grid-cols-1 gap-2.5",
            methods.length === 3 && "sm:grid-cols-3",
            (methods.length === 2 || methods.length === 4) && "sm:grid-cols-2",
          )}
        >
          {methods.map((option) => (
            <MethodOption
              key={option.key}
              icon={option.icon}
              title={option.title}
              note={option.note}
              active={selected === option.key}
              disabled={!option.available}
              onSelect={() => {
                setMethodPicked(true);
                setMethod(option.key);
                if (option.key === "gift_credit") setCoupon(undefined);
              }}
            />
          ))}
        </div>
        {/* The wallet card already says "too low"; spell it out only while nothing else is picked. */}
        {walletShort && !method && balance && price && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]"
          >
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {t("payment.wallet.tooLowNote", {
              balance: money(balance.amount, balance.currency),
              total,
            })}
          </p>
        )}
        {wallet.status === "error" && walletOn && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
          >
            <p>{t("payment.wallet.error")}</p>
            <Button
              type="button"
              variant="outline"
              onClick={reloadWallet}
              className="cursor-pointer rounded-full"
            >
              {t("form.retry")}
            </Button>
          </div>
        )}
        {selected === "wallet" && balance && price && (
          <p className="flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {t("payment.wallet.payNote", {
              total,
              left: money(balance.amount - price.total, balance.currency),
            })}
          </p>
        )}
        {selected === "pay_on_arrival" && (
          <p className="flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {price
              ? t("payment.payOnArrivalNote", { total })
              : t("payment.atReception")}
          </p>
        )}
        {creditPays && (
          <p className="flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {t("payment.giftCredit.note", {
              code: giftCredit.voucher_code,
              total: total || "—",
            })}
          </p>
        )}
        {credit.forThisFlight && !giftCredit && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]"
          >
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {aircraft.trial
              ? t("payment.giftCredit.wrongSeats", {
                  count: credit.forThisFlight.seats ?? 1,
                })
              : t("payment.giftCredit.wrongHours", {
                  count: credit.forThisFlight.hours ?? 1,
                })}
          </p>
        )}
      </section>

      <section className="flex items-start gap-3 rounded-[20px] border border-border bg-card px-5 py-4 text-[15px]">
        <Checkbox
          id="booking-terms"
          checked={terms}
          onCheckedChange={(checked) => setTerms(checked === true)}
          className="mt-0.5 size-5"
        />
        <label htmlFor="booking-terms" className="cursor-pointer">
          {t.rich("payment.terms", {
            booking: (chunks) => (
              <Link
                href="/legal/terms"
                target="_blank"
                className={linkClassName}
              >
                {chunks}
              </Link>
            ),
            cancellation: (chunks) => (
              <Link
                href="/legal/cancellation"
                target="_blank"
                className={linkClassName}
              >
                {chunks}
              </Link>
            ),
          })}
        </label>
      </section>

      {!terms && (
        <p className="-mt-2 text-center text-[13px] text-foreground-2">
          {t("payment.acceptTerms")}
        </p>
      )}

      <SubmitBtn
        type="button"
        onClick={confirm}
        loading={confirming}
        disabled={!terms || !selected || !price}
        label={
          !price
            ? t("payment.confirm")
            : selected === "pay_on_arrival"
              ? t("payment.confirmOnArrival", { total })
              : selected === "wallet"
                ? t("payment.confirmWallet", { total })
                : selected === "online"
                  ? t("payment.confirmCard", { total })
                  : creditPays
                    ? t("payment.confirmGiftCredit")
                    : t("payment.confirm")
        }
        className="h-14"
      />
    </div>
  );
}
