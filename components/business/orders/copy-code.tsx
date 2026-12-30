"use client";

import { useTranslations } from "next-intl";
import CopyButton from "@/components/reusable/copy-button";

export default function CopyCode({ code }: { code: string }) {
  const t = useTranslations("Pages.ForBusiness.order.vouchers");

  return (
    <CopyButton
      value={code}
      label={t("copy", { code })}
      copiedLabel={t("copied")}
      size="icon"
    />
  );
}
