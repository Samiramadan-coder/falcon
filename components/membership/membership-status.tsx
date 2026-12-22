import { cn } from "cn";
import { Check } from "lucide-react";
import { rise } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import * as motion from "motion/react-client";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { membershipSteps, selfFlyDocuments } from "@/constants/membership";
import {
  getMembershipState,
  getMyMembership,
  getRenewalState,
  type MembershipStatus as Status,
} from "@/lib/membership";
import { formatDate } from "@/lib/time";
import RenewMembership from "./renew-membership";
import { getBusinessSettings } from "@/lib/business-settings";
import DocumentChangeRequests, {
  DocumentUpload,
} from "./document-change-requests";

// Stages whose staff reason is worth showing to the member.
const SHOW_REASON = new Set<Status>(["rejected", "suspended"]);

// Stages with a fee to pay: the application fee while under review, the
// membership fee before activation. Each has its own dueHint.
const SHOW_DUE = new Set<Status>(["underReview", "fee"]);

// Stages after activation, which have a card number and validity dates.
const CARD_STATUSES = new Set<Status>(["active", "expired", "suspended"]);

const inProgress = { pill: "border-primary text-primary", dot: "bg-primary" };
const danger = { pill: "border-danger text-danger", dot: "bg-danger" };
const muted = {
  pill: "border-muted-foreground text-muted-foreground",
  dot: "bg-muted-foreground",
};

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
  const [t, format, info, settings] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getMyMembership(),
    getBusinessSettings(),
  ]);
  const { status, currentStep, changes, needsMedical } =
    getMembershipState(info);
  // The member's card: number and dates, once the membership was activated.
  const day = (value: string) =>
    formatDate(format, value, { dateStyle: "long" });
  const issued = CARD_STATUSES.has(status) ? info?.membership : null;
  const cardRows = issued
    ? [
        issued.card_number && {
          label: t("Pages.Membership.status.card"),
          value: issued.card_number,
          ltr: true,
        },
        issued.valid_from && {
          label: t("Pages.Membership.status.validFrom"),
          value: day(issued.valid_from),
        },
        issued.valid_until && {
          label: t(
            status === "expired"
              ? "Pages.Membership.status.endedOn"
              : "Pages.Membership.status.validUntil",
          ),
          value: day(issued.valid_until),
        },
      ].filter((row) => !!row)
    : [];

  // The assigned pathway's Academy course, in the page's language.
  const course = info?.membership?.pathway_course ?? null;
  const courseName = course
    ? course.name[(await getLocale()) === "ar" ? "ar" : "en"]
    : "";
  const renewal = getRenewalState(
    info,
    status,
    settings.membership.renewal_window_days,
  );
  const validUntil = info?.membership?.valid_until;
  // An active member the API keeps off Self-Fly: the documents it waits for.
  const missingDocuments =
    info && !info.self_fly.eligible
      ? selfFlyDocuments(info.self_fly.reasons)
      : [];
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
          : course && status === "pathwayInProgress"
            ? t("Pages.Membership.status.states.pathwayInProgress.courseHint", {
                course: courseName,
              })
            : status === "active" && missingDocuments.length > 0
              ? t("Pages.Membership.status.states.active.documentsHint", {
                  documents: format.list(
                    missingDocuments.map((key) =>
                      t(`Pages.Membership.selfFlyDocuments.${key}`),
                    ),
                    { type: "conjunction" },
                  ),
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

      {cardRows.length > 0 && (
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3 rounded-xl bg-background/40 p-4">
          {cardRows.map(({ label, value, ltr }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-[13px] text-foreground-2">{label}</dt>
              <dd className="text-[15px] font-semibold">
                {ltr ? <span dir="ltr">{value}</span> : value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="text-[14px] leading-relaxed text-foreground-2">{hint}</p>

      {reason && (
        <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] leading-relaxed text-danger">
          {t("Pages.Membership.status.reason", { reason })}
        </p>
      )}

      {status === "changesRequested" && (
        <DocumentChangeRequests documents={changes} />
      )}

      {needsMedical && <DocumentUpload kind="medical" />}

      {course && status === "pathwayInProgress" && (
        <Button
          asChild
          className="h-auto self-start rounded-2xl px-7 py-3.5 text-sm"
        >
          <Link href={`/academy/${course.slug}`}>
            {t("Pages.Membership.status.states.pathwayInProgress.courseLink", {
              course: courseName,
            })}
          </Link>
        </Button>
      )}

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
