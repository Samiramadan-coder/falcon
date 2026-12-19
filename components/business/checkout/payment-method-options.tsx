"use client";

import { Banknote, CreditCard, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import OptionCard from "@/components/gift/option-card";
import { useMoney } from "@/components/booking/use-money";
import { useFeatures } from "@/components/reusable/site-config-provider";
import type {
  CorporateCatalog,
  CorporateCompany,
  CorporatePaymentMethod,
  CorporatePrice,
} from "@/types/corporate";

const METHODS: {
  method: CorporatePaymentMethod;
  Icon: typeof Banknote;
}[] = [
  { method: "bank_transfer", Icon: Banknote },
  { method: "invoice", Icon: FileText },
  { method: "card", Icon: CreditCard },
];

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
  const money = useMoney();
  const { isFeatureOn } = useFeatures();
  const open = price?.payment_methods ?? catalog.payment_methods;
  const cardsOn = isFeatureOn("cardPayments");

  return (
    <div
      role="radiogroup"
      aria-label={t("legend")}
      className="grid grid-cols-1 gap-4"
    >
      {METHODS.filter(({ method }) => method !== "card" || cardsOn).map(
        ({ method, Icon }) => {
          const available = open.includes(method);
          const body = (
            <span className="flex items-start gap-3">
              <Icon
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col gap-1 pe-8">
                <span className="text-[16px] font-bold">
                  {t(`${method}.title`)}
                </span>
                <span className="text-[14px] text-foreground-2">
                  {t(`${method}.description`)}
                </span>
                {method === "invoice" && available && company?.credit_limit && (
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
          );

          if (!available) {
            return (
              <div
                key={method}
                aria-disabled="true"
                className={cn(
                  "rounded-[18px] border border-border bg-card p-4 opacity-60",
                )}
              >
                {body}
              </div>
            );
          }

          return (
            <OptionCard
              key={method}
              active={value === method}
              onSelect={() => onChange(method)}
              className="rounded-[18px] p-4"
            >
              {body}
            </OptionCard>
          );
        },
      )}
    </div>
  );
}
