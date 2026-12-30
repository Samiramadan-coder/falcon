"use client";

import ProfileCard from "./profile-card";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { signOutEverywhere } from "@/lib/api/auth";
import SubmitBtn from "@/components/reusable/submit-btn";

// Ends every session of the account, this one included (/auth/logout-all).
// On success the action redirects home; a failure is shown here and the
// customer stays signed in.
export default function SignOutEverywhere() {
  const t = useTranslations("Pages.Profile.Sessions");
  const tCommon = useTranslations("Auth.Common");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await signOutEverywhere();
        if (!result.ok) setError(result.message);
      } catch (cause) {
        setError(getErrorMessage(cause, tCommon("genericError")));
      }
    });
  };

  return (
    <ProfileCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      contentClassName="flex flex-col gap-3"
    >
      <FieldError errors={error ? [{ message: error }] : []} />
      <SubmitBtn
        type="button"
        variant="outline"
        label={t("submit")}
        loadingLabel={t("submitting")}
        loading={pending}
        onClick={onClick}
        className="h-auto w-auto self-start rounded-2xl border-danger/40 bg-danger/8 px-7 py-3.5 text-sm text-danger hover:bg-danger/15 hover:text-danger"
      />
    </ProfileCard>
  );
}
