"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

// "Didn't get a code?" and a link to send another, or the seconds left until
// one can be sent.
export default function ResendCode({
  seconds,
  disabled,
  onResend,
  className,
}: {
  seconds: number;
  disabled: boolean;
  onResend: () => void;
  className?: string;
}) {
  const t = useTranslations("Auth.Verification");

  return (
    <p className={className}>
      {t("noCode")}{" "}
      {seconds > 0 ? (
        <span aria-live="polite">{t("resendIn", { seconds })}</span>
      ) : (
        <Button
          type="button"
          variant="link"
          className="h-auto cursor-pointer p-0 text-[14px]"
          disabled={disabled}
          onClick={onResend}
        >
          {t("resend")}
        </Button>
      )}
    </p>
  );
}
