"use client";

import { Check, Download, Mail, Printer } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useMoney } from "@/components/booking/use-money";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { CorporateCatalog, CorporateDelivery } from "@/types/corporate";

const DELIVERY_ICONS: Record<CorporateDelivery, typeof Mail> = {
  digital: Download,
  email: Mail,
  printed: Printer,
};

// The day the printed cards are ready: the lead time counted in working days
// (Monday to Friday) from today.
function readyBy(workingDays: number) {
  const date = new Date();
  let left = workingDays;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) left -= 1;
  }
  return date;
}

// How the vouchers reach the company, with what each way costs.
export default function DeliveryOptions({
  catalog,
  labelledBy,
  value,
  onChange,
}: {
  catalog: CorporateCatalog;
  labelledBy: string;
  value: CorporateDelivery;
  onChange: (delivery: CorporateDelivery) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const money = useMoney();

  return (
    <>
      <RadioGroup
        dir={getDirection(locale)}
        aria-labelledby={labelledBy}
        value={value}
        onValueChange={(delivery) =>
          onChange(delivery as CorporateDelivery)
        }
        className="gap-4 md:grid-cols-3"
      >
        {catalog.deliveries.map((delivery) => {
          const active = value === delivery;
          const Icon = DELIVERY_ICONS[delivery];
          const id = `build-delivery-${delivery}`;

          return (
            <label
              key={delivery}
              htmlFor={id}
              className={cn(
                "relative flex cursor-pointer flex-col gap-3 rounded-[20px] border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/55",
                active
                  ? "border-primary bg-card-2"
                  : "border-border bg-card hover:border-foreground/40",
              )}
            >
              <RadioGroupItem
                id={id}
                value={delivery}
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-details`}
                className="pointer-events-none absolute size-px opacity-0"
              />
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-primary"
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <span
                  id={`${id}-title`}
                  className="min-w-0 flex-1 text-[17px] font-bold"
                >
                  {t(`delivery.options.${delivery}.title`)}
                </span>
                {active && (
                  <Check
                    aria-hidden="true"
                    className="size-5 shrink-0 text-primary"
                  />
                )}
              </span>
              <span
                id={`${id}-details`}
                className="flex flex-1 flex-col justify-between gap-3 text-[15px]"
              >
                <span className="text-foreground-2">
                  {t(`delivery.options.${delivery}.description`)}
                </span>
                <span className="font-bold text-primary">
                  {delivery === "printed"
                    ? [
                        t("delivery.perCard", {
                          price: money(
                            catalog.print_fee_per_card.amount,
                            catalog.print_fee_per_card.currency,
                          ),
                        }),
                        catalog.delivery_fee.amount > 0 &&
                          t("delivery.deliveryFee", {
                            price: money(
                              catalog.delivery_fee.amount,
                              catalog.delivery_fee.currency,
                            ),
                          }),
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : t("delivery.free")}
                </span>
              </span>
            </label>
          );
        })}
      </RadioGroup>
      {value === "printed" && (
        <p className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
          {t("delivery.readyBy", {
            days: catalog.print_ready_days,
            date: format.dateTime(readyBy(catalog.print_ready_days), {
              dateStyle: "long",
            }),
          })}
        </p>
      )}
    </>
  );
}
