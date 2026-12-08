import { useLocale, useTranslations } from "next-intl";
import { formatMoney } from "@/lib/money";
import { Separator } from "@/components/ui/separator";
import type { Money } from "@/types/fleet";
import { applyCardClassName, applyCardTitleClassName } from "./shared";

// The administrative approval fee: from the settings before applying, from
// the application after.
export type ApprovalFeeAmounts = {
  // Before VAT.
  amount: Money;
  vat: Money;
  total: Money;
  vatRatePercent: number;
  pricesIncludeVat: boolean;
  // Membership pathway courses for members (or applicants who paid the
  // membership fee) skip it.
  waived: boolean;
};

// The fee, its VAT and total, and that it isn't refunded, or that it's
// waived.
export default function ApprovalFee({ fee }: { fee: ApprovalFeeAmounts }) {
  const t = useTranslations("Pages.Academy.approval.fee");
  const locale = useLocale();
  const money = (value: Money) =>
    formatMoney(value.amount, value.currency, locale);

  return (
    <section className={applyCardClassName}>
      <h2 className={applyCardTitleClassName}>{t("title")}</h2>
      {fee.waived ? (
        <p className="rounded-[14px] bg-emerald-400/10 px-4 py-3 text-[13px] leading-relaxed text-emerald-400">
          {t("waived")}
        </p>
      ) : (
        <>
          <dl className="flex flex-col gap-2.5 text-[14px]">
            <Row label={t("amount")} value={money(fee.amount)} />
            {fee.vat.amount > 0 && (
              <Row
                label={t("vat", { rate: fee.vatRatePercent })}
                value={money(fee.vat)}
              />
            )}
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <dt className="font-bold">{t("total")}</dt>
              <dd className="font-big-shoulders text-[26px] font-extrabold text-primary">
                {money(fee.total)}
              </dd>
            </div>
          </dl>
          {fee.pricesIncludeVat && (
            <p className="text-[12px] text-foreground-2">{t("vatIncluded")}</p>
          )}
          <p className="text-[13px] leading-relaxed text-foreground-2">
            {t("note")}
          </p>
        </>
      )}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-foreground-2">{label}</dt>
      <dd className="text-end font-semibold">{value}</dd>
    </div>
  );
}
