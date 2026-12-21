"use client";

import { toast } from "sonner";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import { requestMembershipRenewal } from "@/lib/api/membership";

// Asks for the yearly renewal. The action refreshes the page, so the status
// card then shows the renewal as pending with its fee.
export default function RenewMembership() {
  const t = useTranslations("Pages.Membership.status.renewal");
  const tCommon = useTranslations("Auth.Common");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await requestMembershipRenewal();
        if (result.ok) toast.success(result.data);
        else setError(result.message);
      } catch (cause) {
        setError(getErrorMessage(cause, tCommon("genericError")));
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <FieldError errors={error ? [{ message: error }] : []} />
      <SubmitBtn
        type="button"
        label={t("submit")}
        loadingLabel={t("submitting")}
        loading={pending}
        onClick={onClick}
        className="h-auto w-auto self-start rounded-2xl px-7 py-3.5 text-sm"
      />
    </div>
  );
}
