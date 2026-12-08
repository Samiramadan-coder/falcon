import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { CourseApplication } from "@/types/academy";

type StepState = "done" | "current" | "upcoming" | "failed";

// Where an application stands on the way to enrolling. `status` is null
// before applying. The medical step shows only for courses that need one:
// staff check the certificate as part of the review.
function stepStates(
  status: CourseApplication["status"] | null,
  medicalRequired: boolean,
) {
  const keys = [
    "fee",
    "review",
    ...(medicalRequired ? (["medical"] as const) : []),
    "approval",
  ] as const;

  const reached = (() => {
    switch (status) {
      case "submitted":
        return 1;
      case "approved":
      case "rejected":
        return keys.length;
      default:
        return 0;
    }
  })();

  return keys.map((key, index): { key: (typeof keys)[number]; state: StepState } => {
    if (status === "rejected" && index === keys.length - 1) {
      return { key, state: "failed" };
    }
    if (status === "approved" || index < reached) return { key, state: "done" };
    // The review covers the medical certificate too.
    if (status === "submitted" && key === "medical") {
      return { key, state: "current" };
    }
    return { key, state: index === reached ? "current" : "upcoming" };
  });
}

// The numbered steps of the approval: fee → review → (medical) → decision.
export default function ApprovalSteps({
  status,
  medicalRequired,
  className,
}: {
  status: CourseApplication["status"] | null;
  medicalRequired: boolean;
  className?: string;
}) {
  const t = useTranslations("Pages.Academy.approval.steps");

  return (
    <ol
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3",
        className,
      )}
    >
      {stepStates(status, medicalRequired).map(({ key, state }, index) => (
        <li
          key={key}
          aria-current={state === "current" ? "step" : undefined}
          className="flex items-center gap-2.5 sm:after:ms-1 sm:after:h-px sm:after:w-8 sm:after:bg-border sm:last:after:hidden"
        >
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-bold",
              state === "done" &&
                "border-emerald-400/40 bg-emerald-400/12 text-emerald-400",
              state === "current" &&
                "border-primary bg-primary text-primary-foreground",
              state === "upcoming" && "border-border text-foreground-2",
              state === "failed" &&
                "border-destructive/40 bg-destructive/12 text-destructive",
            )}
          >
            {state === "done" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : state === "failed" ? (
              <X className="size-3.5" aria-hidden="true" />
            ) : (
              index + 1
            )}
          </span>
          <span
            className={cn(
              "text-[13px]",
              state === "current" ? "font-bold" : "text-foreground-2",
            )}
          >
            {t(key)}
            <span className="sr-only"> · {t(`states.${state}`)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
