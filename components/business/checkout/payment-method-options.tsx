"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { openPaymentMethods } from "@/constants/business";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMoney } from "@/components/booking/use-money";
import { useFeatures } from "@/components/reusable/site-config-provider";
import type {
  CorporateCatalog,
  CorporateCompany,
  CorporatePaymentMethod,
  CorporatePrice,
} from "@/types/corporate";

const METHODS: CorporatePaymentMethod[] = ["bank_transfer", "invoice", "card"];

// The ways to pay for this total. Which are open comes from the API
// (price.payment_methods); the rest show why they are not. Card is hidden
// entirely until the cardPayments flag is on (EFA-112).
export default function PaymentMethodOptions({
  catalog,
  company,
  price,
  value,
  onChange,
}: {
  catalog: CorporateCatalog;
  company: CorporateCompany | null;
  // Null while the price loads or when only a quote number is known: then
  // the catalog's methods apply.
  price: CorporatePrice | null;
  value: CorporatePaymentMethod;
  onChange: (method: CorporatePaymentMethod) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout.payment");
  const locale = useLocale() as Locale;
  const money = useMoney();
  const { isFeatureOn } = useFeatures();
  const open = openPaymentMethods(price, catalog);
  const cardsOn = isFeatureOn("cardPayments");

  return (
    <RadioGroup
      dir={getDirection(locale)}
      aria-label={t("legend")}
      value={value}
      onValueChange={(method) => onChange(method as CorporatePaymentMethod)}
      className="gap-3"
    >
      {METHODS.filter((method) => method !== "card" || cardsOn).map(
        (method) => {
          const available = open.includes(method);
          const active = available && value === method;
          const id = `biz-pay-${method}`;

          return (
            <label
              key={method}
              htmlFor={id}
              className={cn(
                "flex items-start gap-4 rounded-[20px] border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/55 md:p-5",
                active ? "border-primary bg-card-2" : "border-border bg-card",
                available
                  ? !active && "cursor-pointer hover:border-foreground/40"
                  : "cursor-not-allowed opacity-60",
              )}
            >
              <span className="relative mt-0.5 inline-flex shrink-0">
                <RadioGroupItem
                  id={id}
                  value={method}
                  disabled={!available}
                  aria-describedby={`${id}-details`}
                  aria-labelledby={`${id}-title`}
                  className="size-6 border-foreground/50 focus-visible:ring-0 disabled:opacity-100 [&_[data-slot=radio-group-indicator]]:hidden"
                />
                {active && (
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className="pointer-events-none absolute inset-0 m-auto size-3.5 text-primary-foreground"
                  />
                )}
              </span>

              <span className="flex min-w-0 flex-col gap-1.5">
                <span id={`${id}-title`} className="text-[17px] font-bold">
                  {t(`${method}.title`)}
                </span>
                <span id={`${id}-details`} className="flex flex-col gap-1">
                  <span className="text-[15px] text-foreground-2">
                    {t(`${method}.description`)}
                  </span>
                  {method === "invoice" &&
                    available &&
                    company?.credit_limit && (
                      <span className="text-[13px] text-foreground-2/80">
                        {company.credit_limit.amount > 0
                          ? t("invoice.creditLimit", {
                              amount: money(
                                company.credit_limit.amount,
                                company.credit_limit.currency,
                              ),
                            })
                          : t("invoice.noCredit")}
                      </span>
                    )}
                  {!available && (
                    <span className="text-[13px] font-semibold text-primary">
                      {method === "invoice"
                        ? t("invoice.threshold", {
                            amount: money(
                              catalog.invoice_min_total.amount,
                              catalog.invoice_min_total.currency,
                            ),
                          })
                        : t("unavailable")}
                    </span>
                  )}
                </span>
              </span>
            </label>
          );
        },
      )}
    </RadioGroup>
  );
}
