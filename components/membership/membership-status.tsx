import { cn } from "cn";
import { Check } from "lucide-react";
import { rise } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import * as motion from "motion/react-client";
import { getFormatter, getTranslations } from "next-intl/server";
import { membershipSteps } from "@/constants/membership";
import {
  getMembershipState,
  getMyMembership,
  getRenewalState,
  type MembershipStatus as Status,
} from "@/lib/membership";
import { formatDate } from "@/lib/time";
import RenewMembership from "./renew-membership";
import DocumentChangeRequests, {
  DocumentUpload,
} from "./document-change-requests";

// Stages whose staff reason is worth showing to the member.
const SHOW_REASON = new Set<Status>(["rejected", "suspended"]);

// Stages with a fee to pay: the application fee while under review, the
// membership fee before activation. Each has its own dueHint.
const SHOW_DUE = new Set<Status>(["underReview", "fee"]);

const inProgress = { pill: "border-primary text-primary", dot: "bg-primary" };
const danger = { pill: "border-danger text-danger", dot: "bg-danger" };
const muted = { pill: "border-muted-foreground text-muted-foreground", dot: "bg-muted-foreground" };

const statusStyles: Record<Status, { pill: string; dot: string }> = {
  notMember: muted,
  underReview: inProgress,
  medical: inProgress,
  pathway: inProgress,
  pathwayInProgress: inProgress,
  fee: inProgress,
  changesRequested: danger,
  active: { pill: "border-success text-success", dot: "bg-success" },
  rejected: danger,
  expired: muted,
  suspended: danger,
};

// The visitor's place in the membership steps; visitors read as non-members.
export default async function MembershipStatus() {
  const [t, format, info] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getMyMembership(),
  ]);
  const { status, currentStep, changes, needsMedical } =
    getMembershipState(info);
  const renewal = getRenewalState(info, status);
  const validUntil = info?.membership?.valid_until;
  const { pill, dot } = statusStyles[status];
  const reason = SHOW_REASON.has(status)
    ? info?.membership?.stage_reason
    : null;
  // No online payment yet: staff record the fee paid at the club.
  // A requested renewal's fee is due too, on an active or expired membership.
  const due =
    SHOW_DUE.has(status) || renewal === "pending"
      ? info?.membership?.fee_due
      : null;
  const dueAmount = due ? due.total / 100 : 0;
  const amount = t("Pages.Membership.price", {
    amount: formatAmount(dueAmount, Number.isInteger(dueAmount) ? 0 : 2),
  });
  const hint =
    status === "medical" && !needsMedical
      ? t("Pages.Membership.status.states.medical.pendingHint")
      : renewal === "pending"
        ? due
          ? t("Pages.Membership.status.renewal.pending", { amount })
          : t("Pages.Membership.status.renewal.pendingNoFee")
        : due
          ? t(`Pages.Membership.status.states.${status as "fee"}.dueHint`, {
              amount,
            })
          : t(`Pages.Membership.status.states.${status}.hint`);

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
                  !done && !current && "border-border text-muted-foreground",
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
                  !done && !current && "text-muted-foreground",
                )}
              >
                {t(`Pages.Membership.steps.items.${key}.title`)}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="text-[14px] leading-relaxed text-foreground-2">
        {hint}
      </p>

      {reason && (
        <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] leading-relaxed text-danger">
          {t("Pages.Membership.status.reason", { reason })}
        </p>
      )}

      {status === "changesRequested" && (
        <DocumentChangeRequests documents={changes} />
      )}

      {needsMedical && <DocumentUpload kind="medical" />}

      {renewal === "open" && (
        <div className="flex flex-col gap-3 border-t border-border pt-5">
          <p className="text-[14px] leading-relaxed text-foreground-2">
            {status === "active" && validUntil
              ? t("Pages.Membership.status.renewal.open", {
                  date: formatDate(format, validUntil, { dateStyle: "long" }),
                })
              : t("Pages.Membership.status.renewal.openExpired")}
          </p>
          <RenewMembership />
        </div>
      )}
    </motion.section>
  );
}
