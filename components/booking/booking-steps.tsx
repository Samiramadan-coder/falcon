import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

const steps = ["details", "review", "payment"] as const;

// The progress bar above the booking: details → review → payment.
export default async function BookingSteps({
  current,
}: {
  current: (typeof steps)[number];
}) {
  const t = await getTranslations("Pages.Booking.steps");
  const index = steps.indexOf(current);

  return (
    <ol className="grid max-w-118 grid-cols-3 gap-2">
      {steps.map((step, position) => (
        <li
          key={step}
          aria-current={position === index ? "step" : undefined}
          className={cn(
            "border-t-2 pt-2 text-[13px]",
            position <= index
              ? "border-primary font-semibold text-primary"
              : "border-border text-foreground-2",
          )}
        >
          {t(step)}
        </li>
      ))}
    </ol>
  );
}
