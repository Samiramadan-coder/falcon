"use client";

import { useTranslations } from "next-intl";
import type { FieldError as RhfError } from "react-hook-form";
import { FieldError } from "@/components/ui/field";
import OtpInput from "@/components/reusable/otp-input";
import { VERIFICATION_CODE_LENGTH } from "@/lib/validations/auth";

// The boxes for a code sent by email or SMS, with their error under them.
// Use it through react-hook-form's <Controller>: `field` is what it renders.
export default function CodeField({
  field,
  error,
}: {
  field: Omit<React.ComponentProps<typeof OtpInput>, "length">;
  error?: RhfError;
}) {
  const t = useTranslations("Auth.Verification");

  return (
    <div className="flex flex-col gap-2.5">
      <OtpInput
        {...field}
        id="code"
        length={VERIFICATION_CODE_LENGTH}
        aria-label={t("label")}
        aria-invalid={!!error}
        aria-required
        autoFocus
      />
      <FieldError className="text-center text-sm" errors={[error]} />
    </div>
  );
}
