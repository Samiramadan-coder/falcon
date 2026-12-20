"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCompanyLogo } from "@/hooks/use-company-logo";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import LogoFileButton from "@/components/business/logo-file-button";
import VoucherCard from "@/components/business/voucher-card";
import type { Money } from "@/types/fleet";

// The company logo on the vouchers, with a live preview. The order only
// carries that a logo is wanted: the file belongs to the company, so without one
// yet it is a preview, and is uploaded from the order.
export default function LogoOption({
  enabled,
  fee,
  savedSrc,
  canUpload,
  voucherTitle,
  onChange,
}: {
  enabled: boolean;
  fee: Money;
  // The company's logo on file, or null.
  savedSrc: string | null;
  canUpload: boolean;
  // The voucher named on the preview; a generic title without one.
  voucherTitle?: string;
  onChange: (enabled: boolean) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const money = useMoney();
  const tLogo = useTranslations("Pages.ForBusiness.companyLogo");
  const logo = useCompanyLogo({ savedSrc, canUpload });

  const toggle = () => {
    if (enabled) logo.clear();
    onChange(!enabled);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <label
            htmlFor="build-logo"
            className="cursor-pointer text-[17px] font-bold"
          >
            {t("sections.logo")}
          </label>
          <p
            id="build-logo-description"
            className="text-[15px] text-foreground-2"
          >
            {t("logo.fee", {
              price: money(fee.amount, fee.currency),
            })}
          </p>
        </div>
        <Switch
          id="build-logo"
          size="lg"
          checked={enabled}
          onCheckedChange={toggle}
          aria-describedby="build-logo-description"
          className="cursor-pointer data-unchecked:border-border [&_[data-slot=switch-thumb]]:data-unchecked:bg-foreground"
        />
      </div>

      {enabled && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <LogoFileButton
              id="build-logo-file"
              hasLogo={!!logo.src}
              uploading={logo.uploading}
              onPick={logo.pick}
            />
            {/* A saved logo can be replaced, not removed. */}
            {logo.picked && !canUpload && (
              <Button
                type="button"
                variant="ghost"
                onClick={logo.clear}
                className="h-11 rounded-full px-4"
              >
                <X aria-hidden="true" />
                {tLogo("remove")}
              </Button>
            )}
          </div>
          <p className="text-[14px] text-foreground-2">
            {tLogo("hint")}
            {!canUpload && !savedSrc && <> {tLogo("uploadLater")}</>}
          </p>
          {logo.error && (
            <p role="alert" className="text-[14px] text-destructive">
              {logo.error}
            </p>
          )}
          <p role="status" className="text-[14px] text-primary empty:hidden">
            {logo.saved ? tLogo("saved") : ""}
          </p>
        </div>
      )}

      <div
        aria-label={t("logo.previewLabel")}
        role="group"
        className="flex max-w-110 flex-col gap-4"
      >
        <VoucherCard
          title={voucherTitle ?? t("logo.previewTitle")}
          code="EFA-2026-0147"
          logoLabel={t("logo.previewLogo")}
          logoSrc={enabled ? logo.src : null}
          voucherLabel={t("logo.previewVoucher")}
        />
        <p className="text-[14px] text-foreground-2">
          {t("logo.previewHint")}
        </p>
      </div>
    </div>
  );
}
