import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export const CHECKOUT_STEPS = ["company", "payment", "review"] as const;

export type CheckoutStep = (typeof CHECKOUT_STEPS)[number];

// The numbered line above the corporate checkout: company → payment → review.
// Finished steps show a check mark.
export default function CheckoutSteps({ current }: { current: CheckoutStep }) {
  const t = useTranslations("Pages.ForBusiness.checkout.steps");
  const index = CHECKOUT_STEPS.indexOf(current);

  return (
    <ol aria-label={t("label")} className="flex items-center gap-2">
      {CHECKOUT_STEPS.map((step, position) => {
        const done = position < index;
        const active = position === index;

        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-2 not-last:flex-1"
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-[15px] font-bold tabular-nums",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-primary text-primary",
                !done && !active && "border-border text-foreground-2",
              )}
            >
              {done ? (
                <Check className="size-4" strokeWidth={2.5} />
              ) : (
                position + 1
              )}
            </span>
            <span
              className={cn(
                "text-[14px] font-bold sm:text-[15px]",
                active ? "text-foreground" : "text-foreground-2",
              )}
            >
              {t(step)}
              {done && <span className="sr-only"> {t("done")}</span>}
            </span>
            {position < CHECKOUT_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="h-px min-w-2 flex-1 bg-border sm:me-2"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
