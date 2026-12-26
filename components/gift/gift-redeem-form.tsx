"use client";

import { useState } from "react";
import { ArrowRight, Gift as GiftIcon, Plane, Wallet } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { redeemGift } from "@/lib/api/gift";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";
import { lookupVoucher } from "@/lib/api/company-vouchers";
import { isCompanyCode, redeemHref } from "@/lib/company-voucher";
import type { ActionResult } from "@/lib/api/errors";
import type { VoucherLookup } from "@/types/company-voucher";
import type { RedeemGiftResponse } from "@/types/gift";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import CompanyVoucherCard from "./company-voucher-card";
import { useGiftLabel } from "./use-gift-label";

const linkClassName =
  "font-semibold text-primary underline underline-offset-4 hover:no-underline";

type Redeemed = RedeemGiftResponse["data"];

// What the code turned into: wallet credit, or a booking credit for exactly
// the flight on the voucher.
function RedeemedGift({
  redeemed,
  onAnother,
}: {
  redeemed: Redeemed;
  onAnother: () => void;
}) {
  const t = useTranslations("Pages.GiftRedeem");
  const format = useFormatter();
  const label = useGiftLabel();
  const { gift, booking_credit: credit } = redeemed;
  const isValue = gift.kind === "value";
  const Icon = isValue ? Wallet : Plane;
  const message = gift.message?.trim();

  return (
    <section
      aria-live="polite"
      className="flex flex-col gap-4 rounded-[28px] border border-primary/60 bg-card p-6 md:p-8"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/12">
        <Icon className="size-6 text-primary" aria-hidden="true" />
      </span>
      <h2 className="font-big-shoulders text-[30px] font-extrabold leading-tight rtl:leading-[1.3]">
        {label.gift(gift)}
      </h2>
      <p className="text-[15px] text-foreground-2">
        {t("from", { name: gift.sender_name })}
      </p>
      {message && (
        <p className="text-pretty wrap-break-word text-[15px] leading-relaxed">
          “{message}”
        </p>
      )}

      <p className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
        {isValue
          ? t("valueDone")
          : t("creditDone", {
              date: formatDate(
                format,
                credit?.expires_on ?? gift.expires_on,
                { dateStyle: "medium" },
              ),
            })}
      </p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link
          href={isValue ? "/wallet" : "/my-gifts?tab=credits"}
          className={cn(
            buttonVariants(),
            "h-12 rounded-full px-6 text-[15px] font-bold",
          )}
        >
          {isValue ? t("toWallet") : t("toCredits")}
        </Link>
        <button
          type="button"
          onClick={onAnother}
          className={cn(linkClassName, "cursor-pointer text-[15px]")}
        >
          {t("another")}
        </button>
      </div>
    </section>
  );
}

// Gift code entry (POST /v1/gifts/redeem). Signed-out visitors are sent to
// sign in and come back here with the code still filled in. A company voucher
// (EFA-B-…) is looked up first, signed in or not, and its card leads on.
export default function GiftRedeemForm({
  signedIn,
  initialCode,
  initialVoucher,
  emptyText,
}: {
  signedIn: boolean;
  initialCode: string;
  // The lookup of a company code in `initialCode`.
  initialVoucher: ActionResult<VoucherLookup> | null;
  emptyText: string;
}) {
  const t = useTranslations("Pages.GiftRedeem");
  const tCommon = useTranslations("Auth.Common");
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState(
    initialVoucher && !initialVoucher.ok ? initialVoucher.message : undefined,
  );
  const [voucher, setVoucher] = useState(
    initialVoucher?.ok ? initialVoucher.data : null,
  );
  const [redeeming, setRedeeming] = useState(false);
  const [redeemed, setRedeemed] = useState<Redeemed | null>(null);
  const trimmed = code.trim();
  const company = isCompanyCode(trimmed);

  const redeem = async () => {
    if (!trimmed) return;
    setRedeeming(true);
    setError(undefined);
    setVoucher(null);
    const [found, gift] = company
      ? [await lookupVoucher(trimmed).catch(() => null), null]
      : [null, await redeemGift(trimmed).catch(() => null)];
    setRedeeming(false);
    if (found?.ok) setVoucher(found.data);
    else if (gift?.ok) setRedeemed(gift.data);
    else setError((found ?? gift)?.message ?? tCommon("genericError"));
  };

  const another = () => {
    setRedeemed(null);
    setVoucher(null);
    setCode("");
  };

  const callback = trimmed ? redeemHref(trimmed) : "/gift/redeem";

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-14">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          redeem();
        }}
        className="flex min-w-0 flex-col gap-5"
      >
        <LabeledField id="gift-code" label={t("codeLabel")}>
          <Input
            id="gift-code"
            dir="ltr"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setError(undefined);
            }}
            placeholder="EFA-GV-XXXXXX / EFA-B-XXXX-XXXX"
            maxLength={32}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={error ? "gift-code-error" : undefined}
            className={cn(
              controlClassName,
              "h-14 rounded-2xl text-start font-mono text-[18px] tracking-[0.08em] uppercase md:text-[18px] placeholder:text-[15px] placeholder:tracking-normal placeholder:normal-case",
            )}
          />
        </LabeledField>
        <FieldError
          id="gift-code-error"
          className="-mt-2 text-[14px]"
          errors={[{ message: error }]}
        />

        {signedIn || company ? (
          <SubmitBtn disabled={!trimmed} loading={redeeming}>
            {t(company ? "company.check" : "submit")}
            <ArrowRight className="size-4.5 rtl:rotate-180" aria-hidden />
          </SubmitBtn>
        ) : (
          <>
            <Link
              href={{ pathname: SIGN_IN_PATH, query: callbackQuery(callback) }}
              className={cn(
                buttonVariants(),
                "h-14 rounded-full text-base font-bold",
              )}
            >
              {t("signIn")}
            </Link>
            <p className="text-[14px] text-foreground-2">{t("signInNote")}</p>
          </>
        )}
      </form>

      {voucher ? (
        <CompanyVoucherCard
          key={voucher.code}
          voucher={voucher}
          signedIn={signedIn}
          onAnother={another}
        />
      ) : redeemed ? (
        <RedeemedGift redeemed={redeemed} onAnother={another} />
      ) : (
        <div className="flex max-w-[44ch] items-start gap-3 text-[15px] leading-relaxed text-foreground-2/80">
          <GiftIcon
            className="mt-1 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>{emptyText}</p>
        </div>
      )}
    </div>
  );
}
