"use client";

import { useTranslations } from "next-intl";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import {
  TRN_LENGTH,
  type CompanyDetailsField,
} from "@/lib/validations/company-details";
import BusinessField, {
  fieldGridClassName,
} from "@/components/business/business-field";
import SectionCard from "@/components/business/section-card";

// The company and its contact person, for checkout and the company page.
export default function CompanyFields({
  register,
  errors,
}: {
  register: (name: CompanyDetailsField) => UseFormRegisterReturn;
  errors: Partial<Record<CompanyDetailsField, FieldError>>;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");
  const bind = (name: CompanyDetailsField) => ({
    field: register(name),
    error: errors[name],
  });

  return (
    <>
      <SectionCard
        id="biz-company"
        title={t("sections.company")}
        description={t("sections.companyHint")}
      >
        <div className={fieldGridClassName}>
          <BusinessField
            {...bind("companyName")}
            id="biz-company-name"
            label={t("fields.companyName")}
            autoComplete="organization"
            wide
          />
          <BusinessField
            {...bind("trn")}
            id="biz-trn"
            label={t("fields.trn")}
            hint={t("fields.trnHint", { count: TRN_LENGTH })}
            inputMode="numeric"
            placeholder={"0".repeat(TRN_LENGTH)}
            optional
            ltr
          />
          <BusinessField
            {...bind("tradeLicenceNumber")}
            id="biz-licence"
            label={t("fields.tradeLicence")}
            optional
            ltr
          />
          <BusinessField
            {...bind("address")}
            id="biz-address"
            label={t("fields.address")}
            autoComplete="street-address"
          />
          <BusinessField
            {...bind("city")}
            id="biz-city"
            label={t("fields.city")}
            autoComplete="address-level2"
          />
        </div>
      </SectionCard>

      <SectionCard id="biz-contact" title={t("sections.contact")}>
        <div className={fieldGridClassName}>
          <BusinessField
            {...bind("contactName")}
            id="biz-contact-name"
            label={t("fields.contactName")}
            autoComplete="name"
            wide
          />
          <BusinessField
            {...bind("email")}
            id="biz-email"
            label={t("fields.email")}
            type="email"
            autoComplete="email"
            ltr
          />
          <BusinessField
            {...bind("phone")}
            id="biz-phone"
            label={t("fields.phone")}
            type="tel"
            autoComplete="tel"
            ltr
          />
        </div>
      </SectionCard>
    </>
  );
}
