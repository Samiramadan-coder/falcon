"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { updateCompany } from "@/lib/api/corporate";
import {
  COMPANY_API_FIELDS,
  companyDetailsSchema,
  toCompanyDetails,
  toCompanyValues,
  type CompanyDetailsValues,
} from "@/lib/validations/company-details";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import CompanyFields from "@/components/business/company-fields";
import type { CorporateCompany } from "@/types/corporate";

// Edits the company on file. Anyone but its owner sees the details locked.
export default function CompanyForm({
  company,
  canEdit,
  returnTo,
}: {
  company: CorporateCompany;
  canEdit: boolean;
  // Where to go once saved, e.g. the checkout it was opened from.
  returnTo?: string;
}) {
  const t = useTranslations("Pages.ForBusiness.companyDetails");
  // The schema factories take the root translator.
  const tRoot = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => companyDetailsSchema(tRoot), [tRoot]);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanyDetailsValues>({
    resolver: zodResolver(schema),
    defaultValues: toCompanyValues(company),
  });

  const save = async (values: CompanyDetailsValues) => {
    const result = await updateCompany(toCompanyDetails(values)).catch(
      () => null,
    );
    if (!result) {
      setError("root", { message: tRoot("Auth.Common.genericError") });
      return;
    }
    if (!result.ok) {
      let shown = false;
      for (const [name, field] of Object.entries(COMPANY_API_FIELDS)) {
        const message = result.fieldErrors?.[name];
        if (!message) continue;
        setError(field, { message }, { shouldFocus: !shown });
        shown = true;
      }
      if (!shown) setError("root", { message: result.message });
      return;
    }

    toast.success(t("saved"));
    // What the API stored (it rewrites the phone, say) is the new baseline.
    reset(toCompanyValues(result.data));
    if (returnTo) router.push(returnTo);
  };

  return (
    <form noValidate onSubmit={handleSubmit(save)}>
      <fieldset
        disabled={!canEdit}
        className="flex min-w-0 flex-col gap-5"
      >
        {!canEdit && (
          <p className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
            {t("ownerOnly")}
          </p>
        )}
        <CompanyFields register={register} errors={errors} />
        <FieldError className="text-[15px]" errors={[errors.root]} />
        {canEdit && (
          <SubmitBtn
            label={t("save")}
            loadingLabel={t("saving")}
            loading={isSubmitting}
            disabled={!isDirty}
            className="h-12 w-fit px-6 text-[15px]"
          />
        )}
      </fieldset>
    </form>
  );
}
