"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    <Card className="gap-5 rounded-2xl ring-border [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-primary before:block before:h-px before:w-6 before:bg-current">
          {t("eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("title")}
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          {t("description")}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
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
      </CardContent>
    </Card>
  );
}
