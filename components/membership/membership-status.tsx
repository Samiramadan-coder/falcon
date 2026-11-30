import { cn } from "cn";
import { Check } from "lucide-react";
import { rise } from "@/lib/motion";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { membershipSteps } from "@/constants/membership";
import { getMyMembership, isMembershipActive } from "@/lib/membership";

type MembershipStatus = "notMember" | "underReview" | "active";

// TODO: tell the in-between states apart (medical, pathway, expired…) once
// the API documents a non-null membership; until then any inactive record
// counts as under review.
const statusStyles: Record<
  MembershipStatus,
  { pill: string; dot: string; currentStep: number }
> = {
  notMember: {
    pill: "border-muted text-muted",
    dot: "bg-muted",
    currentStep: 0,
  },
  underReview: {
    pill: "border-primary text-primary",
    dot: "bg-primary",
    currentStep: 0,
  },
  active: {
    pill: "border-success text-success",
    dot: "bg-success",
    currentStep: membershipSteps.length,
  },
};

// The visitor's place in the membership steps; visitors read as non-members.
export default async function MembershipStatus() {
  const [t, info] = await Promise.all([getTranslations(), getMyMembership()]);
  const status: MembershipStatus = isMembershipActive(info)
    ? "active"
    : info?.membership
      ? "underReview"
      : "notMember";
  const { pill, dot, currentStep } = statusStyles[status];

  return (
    <motion.section
      {...rise(0.5)}
      aria-label={t("Pages.Membership.status.ariaLabel")}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-big-shoulders text-[20px] font-extrabold leading-8">
          {t("Pages.Membership.status.title")}
        </h2>
        <span
          className={cn(
            "flex items-center gap-2 rounded-full border px-3 py-1.25 text-[14px] font-semibold",
            pill,
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-1.5 rounded-full", dot)}
          />
          {t(`Pages.Membership.status.states.${status}.label`)}
        </span>
      </div>

      <ol className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
        {membershipSteps.map((key, index) => {
          const done = index < currentStep;
          const current = index === currentStep;

          return (
            <li
              key={key}
              aria-current={current ? "step" : undefined}
              className="flex items-center gap-2.5"
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-[14px] font-bold",
                  done && "border-primary bg-primary text-primary-foreground",
                  current && "border-primary text-primary",
                  !done && !current && "border-border text-muted",
                )}
              >
                {done ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "text-[14px] leading-[1.3]",
                  current && "font-semibold",
                  !done && !current && "text-muted",
                )}
              >
                {t(`Pages.Membership.steps.items.${key}.title`)}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="text-[14px] leading-relaxed text-foreground-2">
        {t(`Pages.Membership.status.states.${status}.hint`)}
      </p>
    </motion.section>
  );
}
