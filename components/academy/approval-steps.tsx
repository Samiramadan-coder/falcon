import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { CourseApplication } from "@/types/academy";

type StepState = "done" | "current" | "upcoming" | "failed";

type Medical = CourseApplication["medical"]["status"] | null;

// Where an application stands on the way to enrolling. `status` is null
// before applying. The application takes the ID only; the medical exam is
// a separate step after the preliminary approval (BUSINESS_RULES 3.3), shown
// only for courses that need one, and done only once the certificate is
// approved.
function stepStates(
  status: CourseApplication["status"] | null,
  medicalRequired: boolean,
  medical: Medical,
) {
  const keys = [
    "fee",
    "review",
    "approval",
    ...(medicalRequired ? (["medical"] as const) : []),
  ] as const;

  return keys.map((key): { key: (typeof keys)[number]; state: StepState } => {
    switch (key) {
      case "fee":
        return { key, state: status && status !== "pending_payment" ? "done" : "current" };
      case "review":
        return {
          key,
          state:
            status === "submitted"
              ? "current"
              : status === "approved" || status === "rejected"
                ? "done"
                : "upcoming",
        };
      case "approval":
        return {
          key,
          state:
            status === "approved"
              ? "done"
              : status === "rejected"
                ? "failed"
                : "upcoming",
        };
      case "medical":
        return {
          key,
          state:
            status !== "approved"
              ? "upcoming"
              : medical === "approved"
                ? "done"
                : "current",
        };
    }
  });
}

// The numbered steps: fee → review → preliminary approval → (medical exam).
export default function ApprovalSteps({
  status,
  medicalRequired,
  medical = null,
  className,
}: {
  status: CourseApplication["status"] | null;
  medicalRequired: boolean;
  // The certificate's status on the application, once applied.
  medical?: Medical;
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
      {stepStates(status, medicalRequired, medical).map(({ key, state }, index) => (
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
