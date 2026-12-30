"use client";

import { Check, Link2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localePath } from "@/i18n/routing";
import { certificateVerifyHref } from "@/constants/academy";
import { useCopy } from "@/hooks/use-copy";
import { Button } from "@/components/ui/button";

// Copies the public page that checks a certificate: the one its QR opens.
export default function CopyVerifyLink({ code }: { code: string }) {
  const t = useTranslations("Pages.Certificates");
  const locale = useLocale();
  const { copied, copy } = useCopy();

  const copyLink = () =>
    copy(
      `${window.location.origin}${localePath(locale, certificateVerifyHref(code))}`,
    );

  return (
    <Button
      type="button"
      variant="outline"
      onClick={copyLink}
      className="h-10 cursor-pointer gap-2 rounded-xl px-4 text-[14px] font-semibold"
    >
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Link2 className="size-4" aria-hidden="true" />
      )}
      {copied ? t("copied") : t("copyLink")}
    </Button>
  );
}
