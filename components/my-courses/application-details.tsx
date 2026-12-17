import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { TIME_24 } from "@/lib/time";
import { formatMoney } from "@/lib/money";
import { EVENT_TIME_ZONE } from "@/constants/events";
import {
  MY_COURSES_PATH,
  courseHref,
  enrollmentHref,
} from "@/constants/academy";
import type { Money } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";
import type { AcademyPayChoice, CourseApplication } from "@/types/academy";
import { Separator } from "@/components/ui/separator";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import ApprovalSteps from "@/components/academy/approval-steps";
import type { DocumentSlot } from "@/components/academy/document-uploads";
import { DocumentUpload } from "@/components/membership/document-change-requests";
import type { MembershipDocument } from "@/types/membership";
import { payNowChoices } from "@/lib/academy";
import CourseStatusBadge from "./course-status-badge";
import EnrollForm from "./enroll-form";
import PayDue from "./pay-due";
import ResubmitApplication from "./resubmit-application";
import {
  ActionPanel,
  BackLink,
  DetailCard,
  DetailRows,
  InvoiceLink,
} from "./detail-card";

export type ApplicationActions = {
  // Wallet and card, as switched on; for the fee.
  payMethods: Exclude<AcademyPayChoice, "pay_at_desk">[];
  walletBalance: Money | null;
  // To enroll once approved: the course price split as billed.
  enroll: {
    price: { subtotal: Money; vat: Money; total: Money };
    maxInstallments: number;
    intervalDays: number;
    methods: AcademyPayChoice[];
  } | null;
  // To resubmit once rejected.
  documents: DocumentSlot[];
  // The medical certificate on file, for step 2 once approved.
  medicalDocument: MembershipDocument | null;
};

// One course application: where it stands on the steps, what to do next
// (pay the fee, wait, enroll or resubmit), the fee, the documents attached
// and the decisions so far. `checkout` is the card payment the gateway just
// sent the customer back from, if any.
export default async function ApplicationDetails({
  application,
  checkout,
  actions,
}: {
  application: CourseApplication;
  checkout: Checkout | null;
  actions: ApplicationActions;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.MyCourses"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const { course, fee } = application;
  const money = (value: Money) =>
    formatMoney(value.amount, value.currency, locale);
  const dateTime = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...TIME_24,
      timeZone: EVENT_TIME_ZONE,
    });
  const date = (ymd: string) =>
    format.dateTime(new Date(`${ymd}T00:00:00`), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  // Falls back to the API's raw value for anything not translated yet.
  const label = (group: string, value: string) => {
    const key = `${group}.${value}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : value;
  };

  const openCheckout =
    application.checkout?.status === "pending" ? application.checkout : null;
  const enrollment = application.enrollment;
  const canEnroll =
    application.status === "approved" &&
    (!enrollment || enrollment.status === "cancelled");
  // Step 2: enrolling waits for the medical certificate to be approved.
  const { medical } = application;
  const medicalDue =
    canEnroll && medical.required && medical.status !== "approved";

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={MY_COURSES_PATH} label={t("back")} />

      <header className="flex flex-col gap-2">
        <p className="text-sm text-foreground-2">
          {t("application.reference")}{" "}
          <span dir="ltr" className="font-semibold text-foreground">
            {application.reference}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
            {course.name[locale]}
          </h1>
          <CourseStatusBadge status={application.status} />
        </div>
        <p className="text-sm text-foreground-2">
          {application.submitted_at
            ? t("application.submittedOn", {
                date: dateTime(application.submitted_at),
              })
            : t("application.createdOn", {
                date: dateTime(application.created_at),
              })}
          {application.submission > 1 &&
            ` · ${t("application.submission", { number: application.submission })}`}
        </p>
      </header>

      {checkout && (
        <CheckoutNotice
          checkout={checkout}
          text={{
            paid: t("checkout.feePaid"),
            pending: t("checkout.pending"),
            failed: checkout.failure
              ? t("checkout.failed", { reason: checkout.failure.message })
              : t("checkout.failedGeneric"),
          }}
        />
      )}

      <ApprovalSteps
        status={application.status}
        medicalRequired={medical.required}
        medical={medical.status}
      />

      {medicalDue && (
        <ActionPanel tone={medical.status === "pending" ? "info" : "primary"}>
          <div className="flex flex-col gap-1">
            <p className="font-semibold">
              {medical.status === "pending"
                ? t("medical.pendingTitle")
                : t("medical.uploadTitle")}
            </p>
            <p className="text-[14px] text-foreground-2">
              {medical.status === "pending"
                ? t("medical.pendingBody")
                : medical.status === "expired"
                  ? t("medical.expiredBody")
                  : t("medical.uploadBody")}
            </p>
            {medical.status === "change_requested" &&
              actions.medicalDocument?.review_reason && (
                <p className="text-[14px] text-destructive">
                  {t("application.reason", {
                    reason: actions.medicalDocument.review_reason,
                  })}
                </p>
              )}
          </div>
          {medical.status !== "pending" && (
            <DocumentUpload
              kind="medical"
              document={
                medical.status === "change_requested"
                  ? (actions.medicalDocument ?? undefined)
                  : undefined
              }
              hideTitle
              className="flex flex-col gap-4"
            />
          )}
        </ActionPanel>
      )}

      {application.status === "pending_payment" && (
        <ActionPanel>
          <div className="flex flex-col gap-1">
            <p className="font-semibold">{t("application.payTitle")}</p>
            <p className="text-[14px] text-foreground-2">
              {fee.payment_method === "pay_at_desk"
                ? t("application.payDesk", {
                    methods: payNowChoices(actions.payMethods),
                  })
                : t("application.payIntro")}
            </p>
            {openCheckout && (
              <p className="text-[14px]">
                {t("application.checkoutExpires", {
                  time: dateTime(openCheckout.expires_at),
                })}
              </p>
            )}
          </div>
          <PayDue
            target={{ kind: "fee", reference: application.reference }}
            methods={actions.payMethods}
            walletBalance={actions.walletBalance}
            total={fee.total}
          />
        </ActionPanel>
      )}

      {application.status === "submitted" && (
        <ActionPanel tone="info">
          <p className="font-semibold">{t("application.reviewTitle")}</p>
          <p className="text-[14px] text-foreground-2">
            {t("application.reviewBody")}
          </p>
        </ActionPanel>
      )}

      {application.status === "approved" && enrollment && (
        <ActionPanel tone={enrollment.status === "cancelled" ? "primary" : "success"}>
          <p className="font-semibold">
            {enrollment.status === "cancelled"
              ? t("application.enrollmentCancelled")
              : t("application.enrolled")}
          </p>
          <Link
            href={enrollmentHref(enrollment.reference)}
            className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("application.viewEnrollment", {
              reference: enrollment.reference,
            })}
          </Link>
        </ActionPanel>
      )}

      {canEnroll && !medicalDue && actions.enroll && (
        <DetailCard title={t("enroll.title")}>
          <p className="mb-5 text-[14px] text-foreground-2">
            {t("enroll.intro")}
          </p>
          <EnrollForm
            reference={application.reference}
            {...actions.enroll}
            walletBalance={actions.walletBalance}
          />
        </DetailCard>
      )}

      {application.status === "rejected" && (
        <ActionPanel tone="danger">
          <div className="flex flex-col gap-1">
            <p className="font-semibold">{t("application.rejectedTitle")}</p>
            {application.decision?.reason && (
              <p className="text-[14px]">
                {t("application.reason", {
                  reason: application.decision.reason,
                })}
              </p>
            )}
          </div>
          <ResubmitApplication
            reference={application.reference}
            notes={application.notes}
            documents={actions.documents}
          />
        </ActionPanel>
      )}

      <DetailCard title={t("application.fee")}>
        {fee.waived ? (
          <p className="text-[14px] text-emerald-400">
            {t("application.feeWaivedMembership")}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <DetailRows
              rows={[
                [t("application.feeAmount"), money(fee.amount)],
                [
                  t("vat", { rate: fee.vat_rate_percent }),
                  fee.vat.amount > 0 ? money(fee.vat) : null,
                ],
              ]}
            />
            <Separator />
            <dl className="flex justify-between gap-4 text-lg font-bold">
              <dt>{t("total")}</dt>
              <dd className="text-end text-primary">{money(fee.total)}</dd>
            </dl>
            <Separator />
            <DetailRows
              rows={[
                [
                  t("method"),
                  fee.payment_method
                    ? label("methods", fee.payment_method)
                    : null,
                ],
                [t("paidOn"), fee.paid_at ? dateTime(fee.paid_at) : null],
                [
                  t("invoice"),
                  fee.invoice ? (
                    <InvoiceLink key="invoice" number={fee.invoice} />
                  ) : null,
                ],
              ]}
            />
            {fee.non_refundable && (
              <p className="text-[13px] text-foreground-2">
                {t("application.nonRefundable")}
              </p>
            )}
          </div>
        )}
      </DetailCard>

      <DetailCard title={t("application.documents")}>
        {application.documents.length ? (
          <ul className="flex flex-col gap-3">
            {application.documents.map((document) => (
              <li
                key={`${document.kind}-${document.document_id}`}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-semibold">
                    {label("documentKinds", document.kind)}
                  </span>
                  <span className="text-[13px] text-foreground-2">
                    {[
                      document.number && `${document.number}`,
                      document.expires_on &&
                        t("expires", { date: date(document.expires_on) }),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                <span className="shrink-0 text-[13px] text-foreground-2">
                  {label("documentStatuses", document.status)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-foreground-2">
            {t("application.noDocuments")}
          </p>
        )}
      </DetailCard>

      {application.notes && (
        <DetailCard title={t("application.notes")}>
          <p className="whitespace-pre-line text-[14px] text-foreground-2">
            {application.notes}
          </p>
        </DetailCard>
      )}

      {application.history.length > 0 && (
        <DetailCard title={t("application.history")}>
          <ol className="flex flex-col gap-3">
            {application.history.map((entry) => (
              <li
                key={`${entry.submission}-${entry.decided_at}`}
                className="flex flex-col gap-0.5"
              >
                <span className="font-semibold">
                  {t("application.historyEntry", {
                    number: entry.submission,
                    decision: label("statuses", entry.decision),
                    date: dateTime(entry.decided_at),
                  })}
                </span>
                {entry.reason && (
                  <span className="text-[13px] text-foreground-2">
                    {entry.reason}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </DetailCard>
      )}

      <Link
        href={courseHref(course.slug)}
        className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {t("viewCourse")}
      </Link>
    </div>
  );
}
