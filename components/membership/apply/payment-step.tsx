import { AmountRow } from "./cards";
import { ConfirmCheckbox } from "./fields";
import { useTranslations } from "next-intl";
import { useAed } from "./use-application-options";
import {
  cardClassName,
  cardTitleClassName,
  type ApplicationFee,
} from "./shared";

// Step 4: the fee due. Customers can't pay it online; it's paid at the club.
export default function PaymentStep({ fee }: { fee: ApplicationFee }) {
  const t = useTranslations("Pages.Membership.application.payment");
  const aed = useAed();

  return (
    <section className={cardClassName}>
      <h2 className={cardTitleClassName}>{t("summary")}</h2>
      <div className="flex flex-col gap-1">
        <AmountRow label={t("feeLabel")} value={aed(fee.amount)} />
        <span className="text-[13px] leading-relaxed text-foreground-2">
          {t("feeNote")}
        </span>
      </div>
      {fee.vat !== null && <AmountRow label={t("vat")} value={aed(fee.vat)} />}
      <div className="border-t border-border pt-4">
        <AmountRow label={t("total")} value={aed(fee.total)} strong />
      </div>
      <p className="rounded-[14px] bg-primary/10 px-4 py-3 text-[13px] leading-relaxed">
        {t("payAtClub")}
      </p>
      <ConfirmCheckbox name="feeAccepted" id="membership-fee-accept">
        {/* What they pay, VAT included: the same figure as the total. */}
        {t("acceptFee", { amount: aed(fee.total) })}
      </ConfirmCheckbox>
    </section>
  );
}
