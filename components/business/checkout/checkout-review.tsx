"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/business/section-card";
import type { BusinessCheckoutValues } from "@/lib/validations/business-checkout";
import type { CorporateCompany } from "@/types/corporate";
import type { CheckoutStep } from "./checkout-steps";

const joined = (parts: (string | null | undefined)[], separator = ", ") =>
  parts
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(separator);

// What was entered in the steps before, each card with a way back to it.
export default function CheckoutReview({
  values,
  company,
  canEditCompany,
  printed,
  onEdit,
}: {
  values: BusinessCheckoutValues;
  // The company on file; null when its details were typed in this checkout.
  company: CorporateCompany | null;
  canEditCompany: boolean;
  printed: boolean;
  onEdit: (step: CheckoutStep) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");

  const shown = company
    ? {
        name: company.name,
        licence: company.trade_licence_number,
        trn: company.trn,
        address: joined([company.address, company.city]),
        contact: company.contact_name,
        email: company.email,
        phone: company.phone,
      }
    : {
        name: values.companyName,
        licence: values.tradeLicenceNumber.trim(),
        trn: values.trn.trim(),
        address: joined([values.address, values.city]),
        contact: values.contactName,
        email: values.email,
        phone: values.phone,
      };

  const edit = (step: CheckoutStep, section: string) => (
    <Button
      type="button"
      variant="link"
      aria-label={t("review.editSection", { section })}
      onClick={() => onEdit(step)}
      className="h-auto cursor-pointer p-0 text-[15px] font-bold"
    >
      {t("review.edit")}
    </Button>
  );

  return (
    <>
      <SectionCard
        id="biz-review-company"
        title={t("stepTitles.company")}
        // A company on file is changed by its owner only.
        action={
          company && !canEditCompany
            ? undefined
            : edit("company", t("stepTitles.company"))
        }
      >
        <div className="flex flex-col gap-2 text-[15px] text-foreground-2 wrap-anywhere">
          <p className="font-bold text-foreground">{shown.name}</p>
          {shown.licence && (
            <p>
              {t("fields.tradeLicence")}: <bdi dir="ltr">{shown.licence}</bdi>
            </p>
          )}
          {shown.trn && (
            <p>
              {t("company.trn")}: <bdi dir="ltr">{shown.trn}</bdi>
            </p>
          )}
          {shown.address && <p>{shown.address}</p>}
          {shown.contact && <p>{shown.contact}</p>}
          <ContactLine email={shown.email} phone={shown.phone} />
        </div>
      </SectionCard>

      {printed && (
        <SectionCard
          id="biz-review-delivery"
          title={t("sections.delivery")}
          action={edit("company", t("sections.delivery"))}
        >
          <div className="flex flex-col gap-2 text-[15px] text-foreground-2 wrap-anywhere">
            <p className="font-bold text-foreground">
              {values.deliveryAddress}
            </p>
            <p>{values.deliveryContactName}</p>
            <ContactLine phone={values.deliveryPhone} />
          </div>
        </SectionCard>
      )}

      <SectionCard
        id="biz-review-payment"
        title={t("sections.payment")}
        action={edit("payment", t("sections.payment"))}
      >
        <div className="flex flex-col gap-2 text-[15px] text-foreground-2">
          <p className="font-bold text-foreground">
            {t(`payment.${values.paymentMethod}.title`)}
          </p>
          <p>{t(`payment.${values.paymentMethod}.description`)}</p>
        </div>
      </SectionCard>
    </>
  );
}

function ContactLine({
  email,
  phone,
}: {
  email?: string | null;
  phone?: string | null;
}) {
  if (!email && !phone) return null;

  return (
    <p>
      {email && <bdi dir="ltr">{email}</bdi>}
      {email && phone && " · "}
      {phone && <bdi dir="ltr">{phone}</bdi>}
    </p>
  );
}
