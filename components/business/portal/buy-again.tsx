"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { saveBusinessDraft } from "@/lib/business-draft";
import { businessRoutes } from "@/constants/business";
import { Button } from "@/components/ui/button";
import type { CorporateOrderInput } from "@/types/corporate";

// Opens the package builder on what an earlier order had, at today's prices.
export default function BuyAgain({
  number,
  input,
}: {
  number: string;
  input: CorporateOrderInput;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.orders");
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      aria-label={t("buyAgainLabel", { number })}
      onClick={() => {
        saveBusinessDraft({ input });
        router.push(businessRoutes.build);
      }}
      // Over the row's own link.
      className="relative z-10 h-10 shrink-0 cursor-pointer rounded-xl px-3.5 text-[13px] font-semibold text-primary"
    >
      {t("buyAgain")}
    </Button>
  );
}
