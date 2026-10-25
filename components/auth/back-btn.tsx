"use client";

import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

// Goes back in history, or to `fallbackHref` when the page was opened
// directly (e.g. from an email link) and there is nothing to go back to.
export default function BackBtn({
  fallbackHref = "/",
}: {
  fallbackHref?: string;
}) {
  const t = useTranslations("Auth.Common");
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      aria-label={t("back")}
      onClick={goBack}
      className="mb-6 size-10 cursor-pointer rounded-full bg-transparent hover:border-primary hover:bg-transparent hover:text-primary"
    >
      <ChevronLeft className="rtl:rotate-180" />
    </Button>
  );
}
