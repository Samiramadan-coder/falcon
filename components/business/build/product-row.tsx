"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CorporateProduct } from "@/types/corporate";

const QUICK_ADD = [5, 10, 25] as const;
export const MAX_QUANTITY = 10000;

// A voucher with its quantity. Wallet credits share one card, so their rows
// come without a description.
export default function ProductRow({
  product,
  quantity,
  total,
  detailed = false,
  onChange,
}: {
  product: CorporateProduct;
  quantity: number;
  // The line's amount from the API; null while it loads.
  total: string | null;
  // Shows the description and the larger price.
  detailed?: boolean;
  onChange: (quantity: number) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const money = useMoney();
  const name = product.name[locale];
  const inputId = `build-qty-${product.key}`;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:gap-5">
      <div className="flex min-w-0 items-center gap-4 md:gap-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor={inputId}
            className={cn("font-bold", detailed ? "text-[18px]" : "text-[17px]")}
          >
            {name}
          </label>
          {detailed && (
            <span className="text-[15px] text-foreground-2">
              {product.description[locale]}
            </span>
          )}
          <span
            className={cn(
              "text-[15px]",
              detailed ? "font-bold text-primary" : "text-foreground-2",
            )}
          >
            {t("products.unit", {
              price: money(product.price.amount, product.price.currency),
            })}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:items-end">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.decrease", { name })}
            disabled={quantity <= 0}
            onClick={() => onChange(quantity - 1)}
            className="size-11 cursor-pointer rounded-full border-foreground/40 bg-transparent"
          >
            <Minus aria-hidden="true" />
          </Button>
          <Input
            id={inputId}
            inputMode="numeric"
            dir="ltr"
            value={quantity > 0 ? String(quantity) : ""}
            placeholder="0"
            onChange={(event) =>
              onChange(Number(event.target.value.replace(/\D/g, "")) || 0)
            }
            className="h-11 w-20 rounded-[14px] bg-background text-center text-[17px] font-bold tabular-nums md:text-[17px]"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.increase", { name })}
            disabled={quantity >= MAX_QUANTITY}
            onClick={() => onChange(quantity + 1)}
            className="size-11 cursor-pointer rounded-full border-foreground/40 bg-transparent"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>

        <div className="flex gap-2">
          {QUICK_ADD.map((step) => (
            <Button
              key={step}
              type="button"
              variant="outline"
              aria-label={t("quantity.add", { count: step, name })}
              onClick={() => onChange(quantity + step)}
              className="h-9 min-w-13 cursor-pointer rounded-full bg-transparent px-3 text-[14px] font-bold text-foreground-2 tabular-nums hover:border-primary hover:bg-transparent"
            >
              <bdi dir="ltr">+{step}</bdi>
            </Button>
          ))}
        </div>

        {/* Keeps its height while the price loads, so the rows don't jump. */}
        {quantity > 0 && (
          <p className="min-h-6 text-[15px] text-foreground-2">
            {total && (
              <>
                {t("products.lineTotal")}{" "}
                <span className="font-bold text-foreground">{total}</span>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
