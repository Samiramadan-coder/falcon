"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { certificateVerifyHref } from "@/constants/academy";
import { Button } from "@/components/ui/button";

// Copies the public page that checks a certificate: the one its QR opens.
export default function CopyVerifyLink({ code }: { code: string }) {
  const t = useTranslations("Pages.Certificates");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${prefix}${certificateVerifyHref(code)}`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the verification page link below still works.
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={copy}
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
