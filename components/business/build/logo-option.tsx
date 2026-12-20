"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import VoucherCard from "@/components/business/voucher-card";
import type { Money } from "@/types/fleet";

const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

// The company logo on the vouchers, with a live preview. The file is only for
// the preview: the order carries just that a logo is wanted.
export default function LogoOption({
  enabled,
  fee,
  voucherTitle,
  onChange,
}: {
  enabled: boolean;
  fee: Money;
  // The voucher named on the preview; a generic title without one.
  voucherTitle?: string;
  onChange: (enabled: boolean) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const money = useMoney();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string>();

  useEffect(() => {
    return () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    };
  }, [logoUrl]);

  const pickLogo = (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setLogoError(t("logo.badType"));
    if (file.size > LOGO_MAX_BYTES) return setLogoError(t("logo.tooLarge"));
    setLogoError(undefined);
    setLogoUrl(URL.createObjectURL(file));
    if (!enabled) onChange(true);
  };

  const toggle = () => {
    if (enabled) {
      setLogoUrl(null);
      setLogoError(undefined);
    }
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
            <label
              htmlFor="build-logo-file"
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-5 text-[15px] font-bold transition-colors hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/55"
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {logoUrl ? t("logo.replace") : t("logo.upload")}
              <input
                id="build-logo-file"
                type="file"
                accept={LOGO_TYPES.join(",")}
                className="sr-only"
                onChange={(event) => {
                  pickLogo(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            {logoUrl && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setLogoUrl(null)}
                className="h-11 rounded-full px-4"
              >
                <X aria-hidden="true" />
                {t("logo.remove")}
              </Button>
            )}
          </div>
          <p className="text-[14px] text-foreground-2">
            {t("logo.hint")}
          </p>
          {logoError && (
            <p role="alert" className="text-[14px] text-destructive">
              {logoError}
            </p>
          )}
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
          logoSrc={enabled ? logoUrl : null}
          voucherLabel={t("logo.previewVoucher")}
        />
        <p className="text-[14px] text-foreground-2">
          {t("logo.previewHint")}
        </p>
      </div>
    </div>
  );
}
