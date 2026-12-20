"use client";

import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { cn } from "@/lib/utils";
import {
  TRN_LENGTH,
  type BusinessCheckoutValues,
} from "@/lib/validations/business-checkout";
import { Input } from "@/components/ui/input";
import LabeledField, {
  controlClassName as baseControlClassName,
} from "@/components/reusable/labeled-field";
import SectionCard from "@/components/business/section-card";
import type { CorporateCompany } from "@/types/corporate";

type FormProps = {
  register: UseFormRegister<BusinessCheckoutValues>;
  errors: FieldErrors<BusinessCheckoutValues>;
};

const gridClassName = "grid grid-cols-1 gap-5 md:grid-cols-2";

// The first step: the company and its contact, or the company on file, and
// where printed cards go.
export default function CompanyStep({
  company,
  printed,
  ...form
}: FormProps & {
  // The company on file; null asks for its details.
  company: CorporateCompany | null;
  printed: boolean;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");

  return (
    <>
      {company ? (
        <SectionCard id="biz-company" title={t("sections.company")}>
          <CompanyOnFile company={company} />
        </SectionCard>
      ) : (
        <>
          <SectionCard
            id="biz-company"
            title={t("sections.company")}
            description={t("sections.companyHint")}
          >
            <div className={gridClassName}>
              <TextField
                {...form}
                name="companyName"
                id="biz-company-name"
                label={t("fields.companyName")}
                autoComplete="organization"
                wide
              />
              <TextField
                {...form}
                name="trn"
                id="biz-trn"
                label={t("fields.trn")}
                hint={t("fields.trnHint", { count: TRN_LENGTH })}
                inputMode="numeric"
                placeholder={"0".repeat(TRN_LENGTH)}
                optional
                ltr
              />
              <TextField
                {...form}
                name="tradeLicenceNumber"
                id="biz-licence"
                label={t("fields.tradeLicence")}
                optional
                ltr
              />
              <TextField
                {...form}
                name="address"
                id="biz-address"
                label={t("fields.address")}
                autoComplete="street-address"
              />
              <TextField
                {...form}
                name="city"
                id="biz-city"
                label={t("fields.city")}
                autoComplete="address-level2"
              />
            </div>
          </SectionCard>

          <SectionCard id="biz-contact" title={t("sections.contact")}>
            <div className={gridClassName}>
              <TextField
                {...form}
                name="contactName"
                id="biz-contact-name"
                label={t("fields.contactName")}
                autoComplete="name"
                wide
              />
              <TextField
                {...form}
                name="email"
                id="biz-email"
                label={t("fields.email")}
                type="email"
                autoComplete="email"
                ltr
              />
              <TextField
                {...form}
                name="phone"
                id="biz-phone"
                label={t("fields.phone")}
                type="tel"
                autoComplete="tel"
                ltr
              />
            </div>
          </SectionCard>
        </>
      )}

      {printed && (
        <SectionCard
          id="biz-delivery"
          title={t("sections.delivery")}
          description={t("sections.deliveryHint")}
        >
          <div className={gridClassName}>
            <TextField
              {...form}
              name="deliveryAddress"
              id="biz-delivery-address"
              label={t("fields.deliveryAddress")}
              autoComplete="shipping street-address"
              wide
            />
            <TextField
              {...form}
              name="deliveryContactName"
              id="biz-delivery-name"
              label={t("fields.deliveryContactName")}
            />
            <TextField
              {...form}
              name="deliveryPhone"
              id="biz-delivery-phone"
              label={t("fields.deliveryPhone")}
              type="tel"
              ltr
            />
          </div>
        </SectionCard>
      )}
    </>
  );
}

function CompanyOnFile({ company }: { company: CorporateCompany }) {
  const t = useTranslations("Pages.ForBusiness.checkout.company");

  return (
    <>
      <div className="flex items-start gap-3 rounded-[14px] border border-primary bg-primary/10 p-3.5">
        <Building2
          className="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="flex min-w-0 flex-col gap-0.5 text-[15px]">
          <span className="font-bold">{company.name}</span>
          {company.trn && (
            <span className="text-foreground-2">
              {t("trn")} <bdi dir="ltr">{company.trn}</bdi>
            </span>
          )}
          {company.address && (
            <span className="text-foreground-2">
              {[company.address, company.city].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
      </div>
      {company.on_hold && (
        <p
          role="alert"
          className="rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
        >
          {t("onHold")}
        </p>
      )}
    </>
  );
}

function TextField({
  register,
  errors,
  name,
  id,
  label,
  hint,
  optional = false,
  wide = false,
  ltr = false,
  ...input
}: FormProps & {
  name: Exclude<keyof BusinessCheckoutValues, "terms" | "paymentMethod">;
  id: string;
  label: string;
  // Under the input, and read out with it.
  hint?: string;
  optional?: boolean;
  // Both columns of the grid.
  wide?: boolean;
  // Numbers and emails keep their direction in Arabic.
  ltr?: boolean;
} & Pick<
  React.ComponentProps<"input">,
  "type" | "inputMode" | "autoComplete" | "placeholder"
>) {
  const t = useTranslations("Pages.ForBusiness.checkout.fields");
  const error = errors[name];
  const hintId = `${id}-hint`;

  return (
    <LabeledField
      id={id}
      label={
        optional ? (
          <>
            {label}
            <span className="font-normal text-foreground-2">
              {t("optional")}
            </span>
          </>
        ) : (
          label
        )
      }
      error={error}
      labelClassName="text-[15px] font-bold text-foreground"
      className={wide ? "md:col-span-2" : undefined}
    >
      <Input
        id={id}
        dir={ltr ? "ltr" : undefined}
        className={cn(
          baseControlClassName,
          "bg-foreground/5",
          ltr && "text-start",
        )}
        aria-invalid={!!error}
        aria-describedby={hint ? hintId : undefined}
        {...input}
        {...register(name)}
      />
      {hint && (
        <p id={hintId} className="text-[13px] text-foreground-2/80">
          {hint}
        </p>
      )}
    </LabeledField>
  );
}
