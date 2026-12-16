"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PassengerLimits } from "@/lib/passenger-age";

// "Minimum age 7 years · Maximum weight 110 kg". Client so the server pages
// and the booking form share it; what to show comes from passengerLimits().
export default function PassengerLimitsLine({
  limits,
  className,
}: {
  limits: PassengerLimits;
  className?: string;
}) {
  const t = useTranslations("PassengerLimits");
  const parts = [
    limits.minAge ? t("age", { age: limits.minAge }) : null,
    limits.maxWeightKg ? t("weight", { kg: limits.maxWeightKg }) : null,
  ].filter(Boolean);

  if (parts.length === 0) return null;

  return (
    <p
      className={`flex items-start gap-2 text-[14px] leading-relaxed text-foreground-2 ${className ?? ""}`}
    >
      <Info
        className="mt-0.5 size-4 shrink-0 text-primary"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>{parts.join(" · ")}</span>
    </p>
  );
}
