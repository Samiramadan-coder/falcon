import { ArrowRight } from "lucide-react";
import { cn, formatAmount } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import PillLink from "@/components/reusable/pill-link";
import BackLink from "./back-link";

type Price = {
  price: Money;
  // e.g. "AED / hour"; the bar uses the short form, e.g. "AED/hr".
  unit: string;
  // A short tax line under the price, e.g. "Before VAT".
  vat?: string;
};

function Amount({ price, className }: { price: Money; className: string }) {
  return (
    <span className={cn("font-big-shoulders font-extrabold", className)}>
      {/* The API sends fils. */}
      {formatAmount(price.amount / 100)}
    </span>
  );
}

// The sticky price card beside the content from 900px up.
export function DetailBookingCard({
  price,
  unit,
  vat,
  note,
  href,
  label,
  back,
}: Price & {
  note: string;
  href: string;
  label: string;
  back: { href: string; label: string };
}) {
  return (
    <aside className="hidden rounded-[26px] border border-border bg-card p-6 min-[900px]:sticky min-[900px]:top-26.25 min-[900px]:block">
      <p className="mb-1 flex items-baseline gap-2">
        <Amount price={price} className="text-[34px]" />
        <span className="text-[14px] text-foreground-2">{unit}</span>
      </p>
      {vat && <p className="text-[13px] text-foreground-2/80">{vat}</p>}
      <p className="mb-5 mt-3 text-[15px] leading-relaxed text-foreground-2">
        {note}
      </p>
      <PillLink href={href} className="h-13 w-full text-[17px]">
        {label}
      </PillLink>
      <BackLink href={back.href} label={back.label} className="mt-4" />
    </aside>
  );
}

// Stands in for the booking card below 900px, pinned to the bottom.
export function DetailBookingBar({
  price,
  unit,
  vat,
  href,
  label,
}: Price & { href: string; label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card/95 px-5 py-3 md:px-14 backdrop-blur-md min-[900px]:hidden">
      <div>
        <p className="flex items-baseline gap-1.5">
          <Amount price={price} className="text-[24px]" />
          <span className="text-[14px] text-foreground-2">{unit}</span>
        </p>
        {vat && <p className="text-[12px] text-foreground-2/80">{vat}</p>}
      </div>
      <PillLink href={href} className="h-11 py-0">
        {label}
        <ArrowRight
          className="size-4 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </PillLink>
    </div>
  );
}
