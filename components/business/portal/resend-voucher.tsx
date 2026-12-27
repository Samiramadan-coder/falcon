"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { resendVoucher } from "@/lib/api/portal";
import { Button } from "@/components/ui/button";

// Emails a voucher again to the person it was sent to.
export default function ResendVoucher({
  code,
  email,
}: {
  code: string;
  email: string;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.vouchers");
  const tCommon = useTranslations("Auth.Common");
  const [sending, setSending] = useState(false);
  // Stops a double click before the button is disabled: each one is an email.
  const busy = useRef(false);

  const resend = async () => {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    const result = await resendVoucher(code).catch(() => null);
    busy.current = false;
    setSending(false);
    if (result?.ok) toast.success(t("resent", { email }));
    else toast.error(result?.message ?? tCommon("genericError"));
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={sending}
      aria-label={t("resendLabel", { code, email })}
      onClick={resend}
      className="mt-2 h-10 cursor-pointer rounded-xl px-3.5 text-[13px] font-semibold text-primary"
    >
      {t(sending ? "resending" : "resend")}
    </Button>
  );
}
