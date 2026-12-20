"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCompanyLogo } from "@/hooks/use-company-logo";
import LogoFileButton from "@/components/business/logo-file-button";
import SectionCard from "@/components/business/section-card";

// The logo for an order that asked for one. The first order creates the
// company, so this is where most customers send it.
export default function OrderLogo({
  savedSrc,
  canUpload,
}: {
  // The logo on file, or null.
  savedSrc: string | null;
  // The company's owner, while the logo can still change.
  canUpload: boolean;
}) {
  const t = useTranslations("Pages.ForBusiness.companyLogo");
  const { src, error, saved, uploading, pick } = useCompanyLogo({
    savedSrc,
    canUpload,
  });

  return (
    <SectionCard
      id="order-logo"
      title={t("title")}
      description={
        src ? t("onFile") : canUpload ? t("missing") : t("missingOwner")
      }
    >
      {src && (
        <div className="flex h-28 w-full max-w-70 items-center justify-center rounded-[14px] bg-paper p-4">
          <Image
            src={src}
            alt={t("title")}
            width={240}
            height={80}
            unoptimized
            className="max-h-full w-auto max-w-full object-contain"
          />
        </div>
      )}
      {canUpload && (
        <div className="flex flex-col gap-3">
          <LogoFileButton
            id="order-logo-file"
            hasLogo={!!src}
            uploading={uploading}
            onPick={pick}
          />
          <p className="text-[14px] text-foreground-2">{t("hint")}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-[14px] text-destructive">
          {error}
        </p>
      )}
      <p role="status" className="text-[14px] text-primary empty:hidden">
        {saved ? t("saved") : ""}
      </p>
    </SectionCard>
  );
}
