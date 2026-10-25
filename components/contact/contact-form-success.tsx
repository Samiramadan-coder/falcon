"use client";

import { CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import PanelCard from "@/components/reusable/panel-card";

export default function ContactFormSuccess({
  onReset,
}: {
  onReset: () => void;
}) {
  const t = useTranslations();

  return (
    <PanelCard className="flex flex-col items-start gap-5">
      <CircleCheck className="size-10 text-primary" aria-hidden="true" />

      <div role="status" className="flex flex-col gap-2">
        <h2 className="text-[26px] font-bold">
          {t("Pages.Contact.form.success.title")}
        </h2>
        <p className="text-pretty text-[17px] leading-relaxed text-foreground-2">
          {t("Pages.Contact.form.success.description")}
        </p>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="h-13 cursor-pointer rounded-full border border-border px-8 text-[17px] font-bold transition-colors hover:border-primary"
      >
        {t("Pages.Contact.form.success.again")}
      </button>
    </PanelCard>
  );
}
