import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { cn, formatAed } from "@/lib/utils";
import { giftConfig } from "@/constants/gift";
import type { Locale } from "@/i18n/routing";
import type { GiftValues } from "@/lib/validations/gift";
import type { GiftItem } from "@/lib/gift-pricing";
import ImagePlaceholder from "@/components/reusable/image-placeholder";

// The voucher as the recipient will see it; re-renders as the form changes.
export default function GiftCardPreview({
  values,
  item,
  code,
}: {
  values: GiftValues;
  item: GiftItem;
  code?: string;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const isValue = values.type === "value";
  const hourly = !isValue && values.product === "hourly";
  const { route, aircraft } = item;
  const image = isValue
    ? giftConfig.valueImage
    : hourly
      ? aircraft?.cover
      : route?.cover;
  const recipient = values.recipientName.trim();
  const sender = values.senderName.trim();
  const message = values.message.trim();

  return (
    <figure
      aria-label={t("Pages.GiftAFlight.preview.label")}
      className="relative m-0 flex aspect-1200/750 w-full min-w-0 overflow-hidden rounded-[28px] border border-primary bg-background"
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 520px, 100vw"
          // Only our own artwork comes with a blur.
          placeholder={typeof image === "string" ? "empty" : "blur"}
          className="object-cover rtl:-scale-x-100"
        />
      ) : (
        <ImagePlaceholder icon={false} />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-background/95 via-background/70 to-background/25 rtl:bg-linear-to-l"
      />

      <div className="relative flex w-full flex-col justify-between p-5 sm:p-7">
        <div className="flex flex-col gap-0.5">
          <span className="text-[14px] font-bold text-primary">
            {t("Pages.GiftAFlight.preview.brand")}
          </span>
          <span className="text-[13px] text-foreground-2">
            {isValue
              ? t("Pages.GiftAFlight.preview.kickerValue")
              : t("Pages.GiftAFlight.preview.kickerExperience")}
          </span>
        </div>

        <div className="flex max-w-[78%] flex-col gap-2">
          <p className="text-balance font-big-shoulders text-[30px] font-extrabold leading-[1.05] sm:text-[40px] rtl:leading-[1.25]">
            {isValue
              ? t("Pages.GiftAFlight.price", {
                  amount:
                    values.amountAed > 0 ? formatAed(values.amountAed) : "—",
                })
              : hourly
                ? (aircraft?.name[locale] ??
                  t("Pages.GiftAFlight.preview.hourlyFlight"))
                : (route?.name[locale] ??
                  t("Pages.GiftAFlight.preview.trialFlight"))}
          </p>
          <p className="text-[14px] font-semibold text-primary">
            {isValue
              ? t("Pages.GiftAFlight.preview.valueSubtitle")
              : hourly
                ? t("Pages.GiftAFlight.preview.hourlySubtitle", {
                    hours: t("Pages.Booking.form.hours", {
                      count: values.hours,
                    }),
                  })
                : t("Pages.GiftAFlight.preview.experienceSubtitle", {
                    seats: t("Pages.GiftAFlight.seats", {
                      count: values.seats,
                    }),
                  })}
          </p>
          <p
            className={cn(
              "line-clamp-3 text-pretty break-words text-[14px] leading-relaxed",
              message ? "text-foreground" : "text-foreground-2",
            )}
          >
            “{message || t("Pages.GiftAFlight.preview.messagePlaceholder")}”
          </p>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[15px] font-bold">
              {sender
                ? t("Pages.GiftAFlight.preview.from", { name: sender })
                : t("Pages.GiftAFlight.preview.fromPlaceholder")}
            </span>
            <span className="truncate text-[13px] text-foreground-2">
              {recipient
                ? t("Pages.GiftAFlight.preview.to", { name: recipient })
                : t("Pages.GiftAFlight.preview.toPlaceholder")}
            </span>
          </div>

          {code && (
            <div className="flex shrink-0 flex-col items-end gap-0.5 rtl:items-start">
              <span className="text-[12px] text-foreground-2">
                {t("Pages.GiftAFlight.preview.codeLabel")}
              </span>
              <span dir="ltr" className="text-[16px] font-bold text-primary">
                {code}
              </span>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
