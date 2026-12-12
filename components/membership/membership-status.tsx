import { cn } from "cn";
import { Check } from "lucide-react";
import { rise } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { membershipSteps } from "@/constants/membership";
import {
  documentsNeedingChange,
  getMyMembership,
  isMembershipActive,
} from "@/lib/membership";
import DocumentChangeRequests, {
  DocumentUpload,
} from "./document-change-requests";
import type { MembershipStage, MyMembership } from "@/types/membership";

type MembershipStatus =
  | "notMember"
  | "underReview"
  | "medical"
  | "pathway"
  | "pathwayInProgress"
  | "fee"
  | "changesRequested"
  | "active"
  | "rejected"
  | "expired"
  | "suspended";

const ALL_DONE = membershipSteps.length;

// Each stage's badge, and which of the membershipSteps it is on.
const stages: Record<
  MembershipStage,
  { status: MembershipStatus; currentStep: number }
> = {
  application: { status: "underReview", currentStep: 0 },
  medical: { status: "medical", currentStep: 1 },
  pathway: { status: "pathway", currentStep: 2 },
  pathway_in_progress: { status: "pathwayInProgress", currentStep: 3 },
  fee: { status: "fee", currentStep: 4 },
  active: { status: "active", currentStep: ALL_DONE },
  rejected: { status: "rejected", currentStep: 0 },
  expired: { status: "expired", currentStep: ALL_DONE },
  suspended: { status: "suspended", currentStep: ALL_DONE },
};

// Stages that end the application; staff can't send documents back on them.
const FINAL = new Set<MembershipStatus>([
  "active",
  "rejected",
  "expired",
  "suspended",
]);

// Stages whose staff reason is worth showing to the member.
const SHOW_REASON = new Set<MembershipStatus>(["rejected", "suspended"]);

const inProgress = { pill: "border-primary text-primary", dot: "bg-primary" };
const danger = { pill: "border-danger text-danger", dot: "bg-danger" };
const muted = { pill: "border-muted text-muted", dot: "bg-muted" };

const statusStyles: Record<MembershipStatus, { pill: string; dot: string }> = {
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

function membershipStatus(
  info: MyMembership | null,
  hasChangeRequests: boolean,
): { status: MembershipStatus; currentStep: number } {
  const stage = info?.membership?.stage;
  if (!stage) return { status: "notMember", currentStep: 0 };
  if (isMembershipActive(info)) {
    return { status: "active", currentStep: ALL_DONE };
  }
  const current = stages[stage] ?? stages.application;
  // Staff sent a document back: the badge says so, the steps stay put.
  if (hasChangeRequests && !FINAL.has(current.status)) {
    return { ...current, status: "changesRequested" };
  }
  return current;
}

// The visitor's place in the membership steps; visitors read as non-members.
export default async function MembershipStatus() {
  const [t, info] = await Promise.all([getTranslations(), getMyMembership()]);
  const changes = documentsNeedingChange(info);
  const { status, currentStep } = membershipStatus(info, changes.length > 0);
  const { pill, dot } = statusStyles[status];
  const reason = SHOW_REASON.has(status)
    ? info?.membership?.stage_reason
    : null;
  // At the medical stage the member uploads the certificate here.
  const needsMedical = status === "medical" && !info?.documents.medical;
  // No online payment yet: staff record the fee paid at the club.
  const due = status === "fee" ? info?.membership?.fee_due : null;
  const dueAmount = due ? due.total / 100 : 0;
  const hint =
    status === "medical" && !needsMedical
      ? t("Pages.Membership.status.states.medical.pendingHint")
      : due
        ? t("Pages.Membership.status.states.fee.dueHint", {
            amount: t("Pages.Membership.price", {
              amount: formatAmount(
                dueAmount,
                Number.isInteger(dueAmount) ? 0 : 2,
              ),
            }),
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
    </motion.section>
  );
}
