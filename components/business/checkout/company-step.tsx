"use client";

import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import type { BusinessCheckoutValues } from "@/lib/validations/business-checkout";
import BusinessField, {
  fieldGridClassName,
} from "@/components/business/business-field";
import CompanyFields from "@/components/business/company-fields";
import SectionCard from "@/components/business/section-card";
import type { CorporateCompany } from "@/types/corporate";

// The first step: the company and its contact, or the company on file, and
// where printed cards go.
export default function CompanyStep({
  register,
  errors,
  company,
  editHref,
  onLeave,
  printed,
}: {
  register: UseFormRegister<BusinessCheckoutValues>;
  errors: FieldErrors<BusinessCheckoutValues>;
  // The company on file; null asks for its details.
  company: CorporateCompany | null;
  // Where its owner edits it; null for anyone else.
  editHref: string | null;
  // Before going there.
  onLeave: () => void;
  printed: boolean;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");

  return (
    <>
      {company ? (
        <SectionCard
          id="biz-company"
          title={t("sections.company")}
          action={
            editHref && (
              <Link
                href={editHref}
                onClick={onLeave}
                aria-label={t("review.editSection", {
                  section: t("sections.company"),
                })}
                className="text-[15px] font-bold text-primary hover:underline"
              >
                {t("review.edit")}
              </Link>
            )
          }
        >
          <CompanyOnFile company={company} />
        </SectionCard>
      ) : (
        <CompanyFields register={register} errors={errors} />
      )}

      {printed && (
        <SectionCard
          id="biz-delivery"
          title={t("sections.delivery")}
          description={t("sections.deliveryHint")}
        >
          <div className={fieldGridClassName}>
            <BusinessField
              field={register("deliveryAddress")}
              error={errors.deliveryAddress}
              id="biz-delivery-address"
              label={t("fields.deliveryAddress")}
              autoComplete="shipping street-address"
              wide
            />
            <BusinessField
              field={register("deliveryContactName")}
              error={errors.deliveryContactName}
              id="biz-delivery-name"
              label={t("fields.deliveryContactName")}
            />
            <BusinessField
              field={register("deliveryPhone")}
              error={errors.deliveryPhone}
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
