import { FileText } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate, formatDateTime } from "@/lib/time";
import { translateOr } from "@/lib/translate-or";
import { formatMoney } from "@/lib/money";
import {
  MY_COURSES_PATH,
  applicationHref,
  courseHref,
  learnHref,
} from "@/constants/academy";
import type { Money } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";
import type { BusinessSettings } from "@/types/business-settings";
import type {
  BankTransfer,
  Enrollment,
  InstallmentPayMethod,
} from "@/types/academy";
import { payNowChoices } from "@/lib/academy";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { Separator } from "@/components/ui/separator";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import CourseStatusBadge from "./course-status-badge";
import PayDue from "./pay-due";
import {
  ActionLink,
  ActionPanel,
  BackLink,
  DetailCard,
  DetailRows,
  InvoiceLink,
  TextLink,
} from "@/components/reusable/detail/detail-card";

// One enrollment: whether the trainee is blocked, the next installment to
// pay, the price and every installment with its invoice. `checkout` is the
// card payment the gateway just sent the customer back from, if any. A
// bank transfer waiting for Finance takes the place of the pay form; a
// rejected one shows why, above the form to pay again.
export default async function EnrollmentDetails({
  enrollment,
  checkout,
  payMethods,
  walletBalance,
  bank,
}: {
  enrollment: Enrollment;
  checkout: Checkout | null;
  payMethods: InstallmentPayMethod[];
  walletBalance: Money | null;
  bank: BusinessSettings["payments"] | null;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.MyCourses"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const money = (value: Money) =>
    formatMoney(value.amount, value.currency, locale);
  const dateTime = (iso: string) => formatDateTime(format, iso);
  const date = (ymd: string) => formatDate(format, ymd);
  const label = (group: string, value: string) =>
    translateOr(t, `${group}.${value}`, value);

  const { course, price } = enrollment;
  const payable = ["pending_payment", "active"].includes(enrollment.status);
  // Installments are paid in order: the first one not paid yet.
  const next = payable
    ? enrollment.installments.find((item) => item.status !== "paid")
    : undefined;
  const openCheckout =
    next?.checkout?.status === "pending" ? next.checkout : null;
  const transfer = next?.bank_transfer ?? null;
  const awaiting = transfer?.status === "awaiting_confirmation";
  const awaitingTransfer = (item: { bank_transfer: BankTransfer | null }) =>
    item.bank_transfer?.status === "awaiting_confirmation";
  // Today at the club (Y-m-d), to tell a due installment from a later one.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
  }).format(new Date());

  return (
    <div className="flex flex-col gap-6">
      <BackLink
        href={`${MY_COURSES_PATH}?tab=enrollments`}
        label={t("back")}
      />

      <header className="flex flex-col gap-2">
        <p className="text-sm text-foreground-2">
          {t("enrollment.reference")}{" "}
          <span dir="ltr" className="font-semibold text-foreground">
            {enrollment.reference}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
            {course.name[locale]}
          </h1>
          <CourseStatusBadge status={enrollment.status} />
        </div>
        <p className="text-sm text-foreground-2">
          {enrollment.cancelled_at
            ? t("enrollment.cancelledOn", {
                date: dateTime(enrollment.cancelled_at),
              })
            : t("enrollment.enrolledOn", {
                date: dateTime(enrollment.created_at),
              })}
          {enrollment.cancel_reason &&
            ` · ${label("cancelReasons", enrollment.cancel_reason)}`}
        </p>
      </header>

      {checkout && (
        <CheckoutNotice
          checkout={checkout}
          text={{
            paid: t("checkout.installmentPaid"),
            pending: t("checkout.pending"),
            failed: checkout.failure
              ? t("checkout.failed", { reason: checkout.failure.message })
              : t("checkout.failedGeneric"),
          }}
        />
      )}

      {/* Waiting for the first transfer: the panel below says so. */}
      {enrollment.blocked &&
        enrollment.blocked_reason &&
        !(awaiting && enrollment.blocked_reason === "enrollment_not_active") && (
        <ActionPanel tone="danger">
          <p className="font-semibold">{t("enrollment.blockedTitle")}</p>
          <p className="text-[14px]">
            {label("blockedReasons", enrollment.blocked_reason)}
          </p>
        </ActionPanel>
      )}

      {enrollment.status === "cancelled" && (
        <ActionPanel>
          <p className="text-[14px]">{t("enrollment.cancelledBody")}</p>
          <TextLink href={applicationHref(enrollment.application)}>
            {t("enrollment.enrollAgain")}
          </TextLink>
        </ActionPanel>
      )}

      {["active", "completed"].includes(enrollment.status) && (
        <ActionPanel tone="success">
          <p className="text-[14px]">{t("enrollment.learnBody")}</p>
          <ActionLink href={learnHref(enrollment.reference)}>
            {t("enrollment.learn")}
          </ActionLink>
        </ActionPanel>
      )}

      {next && awaiting && transfer && (
        <ActionPanel tone="info">
          <div className="flex flex-col gap-1">
            <p className="font-semibold">
              {t("enrollment.nextTitle", {
                number: next.number,
                count: next.of,
              })}{" "}
              · {t("transfer.awaitingTitle")}
            </p>
            <p className="text-[14px] text-foreground-2">
              {enrollment.status === "pending_payment"
                ? t("transfer.awaitingFirst")
                : t("transfer.awaitingBody")}
            </p>
          </div>
          <TransferRows transfer={transfer} />
        </ActionPanel>
      )}

      {next && !awaiting && (
        <ActionPanel tone={next.status === "overdue" ? "danger" : "primary"}>
          <div className="flex flex-col gap-1">
            <p className="font-semibold">
              {t("enrollment.nextTitle", {
                number: next.number,
                count: next.of,
              })}
            </p>
            <p className="text-[14px] text-foreground-2">
              {next.status === "overdue"
                ? t("enrollment.overdue", { date: date(next.due_on) })
                : t("enrollment.dueOn", { date: date(next.due_on) })}
            </p>
            {enrollment.status === "pending_payment" &&
              enrollment.payment_method === "pay_at_desk" && (
                <p className="text-[14px] text-foreground-2">
                  {t("enrollment.payDesk", {
                    methods: payNowChoices(payMethods),
                  })}
                </p>
              )}
            {transfer?.status === "rejected" && (
              <p role="alert" className="text-[14px] text-destructive">
                {transfer.reject_reason
                  ? t("transfer.rejected", { reason: transfer.reject_reason })
                  : t("transfer.rejectedGeneric")}
                <span className="block">{t("transfer.payAgain")}</span>
              </p>
            )}
            {openCheckout && (
              <p className="text-[14px]">
                {t("application.checkoutExpires", {
                  time: dateTime(openCheckout.expires_at),
                })}
              </p>
            )}
          </div>
          <PayDue
            target={{
              kind: "installment",
              reference: enrollment.reference,
              number: next.number,
            }}
            methods={payMethods}
            initialMethod={
              enrollment.payment_method === "bank_transfer" ||
              transfer?.status === "rejected"
                ? "bank_transfer"
                : null
            }
            walletBalance={walletBalance}
            total={next.total}
            bank={bank}
          />
        </ActionPanel>
      )}

      <DetailCard title={t("enrollment.summary")}>
        <div className="flex flex-col gap-3">
          <DetailRows
            rows={[
              [t("enroll.subtotal"), money(price.subtotal)],
              [
                t("vat", { rate: price.vat_rate_percent }),
                price.vat.amount > 0 ? money(price.vat) : null,
              ],
              [t("total"), money(price.total)],
            ]}
          />
          <Separator />
          <DetailRows
            rows={[
              [t("enrollment.paid"), money(enrollment.paid)],
              [t("enrollment.outstanding"), money(enrollment.outstanding)],
              [
                t("enrollment.installments"),
                String(enrollment.installments_count),
              ],
            ]}
          />
        </div>
      </DetailCard>

      <DetailCard title={t("enrollment.schedule")}>
        <ul className="flex flex-col gap-3">
          {enrollment.installments.map((installment) => (
            <li
              key={installment.number}
              className="flex flex-col gap-2 rounded-xl border border-border bg-background/40 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {t("enrollment.installment", {
                    number: installment.number,
                    count: installment.of,
                  })}
                </span>
                {/* The API calls every unpaid one "due"; a later date reads
                    as upcoming, and a transfer waiting for Finance says so. */}
                <CourseStatusBadge
                  status={
                    installment.status !== "paid" && awaitingTransfer(installment)
                      ? "transfer_pending"
                      : installment.status === "due" && installment.due_on > today
                        ? "upcoming"
                        : installment.status
                  }
                />
              </div>
              <DetailRows
                rows={[
                  [t("enrollment.amount"), money(installment.total)],
                  [t("enrollment.due"), date(installment.due_on)],
                  [
                    t("paidOn"),
                    installment.paid_at ? dateTime(installment.paid_at) : null,
                  ],
                  [
                    t("method"),
                    installment.payment_method
                      ? label("methods", installment.payment_method)
                      : null,
                  ],
                  [
                    t("invoice"),
                    installment.invoice ? (
                      <InvoiceLink key="invoice" number={installment.invoice} />
                    ) : null,
                  ],
                ]}
              />
            </li>
          ))}
        </ul>
      </DetailCard>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <TextLink href={applicationHref(enrollment.application)}>
          {t("enrollment.viewApplication")}
        </TextLink>
        <TextLink href={courseHref(course.slug)}>
          {t("viewCourse")}
        </TextLink>
      </div>
    </div>
  );
}

// What the customer sent with a bank transfer, and the receipt (a signed
// link, good for 30 minutes after the page loads).
async function TransferRows({ transfer }: { transfer: BankTransfer }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.MyCourses.transfer"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);

  return (
    <DetailRows
      rows={[
        [
          t("sentAmount"),
          formatMoney(transfer.amount.amount, transfer.amount.currency, locale),
        ],
        [t("date"), formatDate(format, transfer.transferred_on)],
        [
          t("sentReference"),
          transfer.transfer_reference ? (
            <span key="reference" dir="ltr">
              {transfer.transfer_reference}
            </span>
          ) : null,
        ],
        [t("submittedAt"), formatDateTime(format, transfer.submitted_at)],
        [
          t("receipt"),
          transfer.receipt ? (
            <a
              key="receipt"
              href={transfer.receipt.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
            >
              <FileText className="size-4" aria-hidden="true" />
              {t("viewReceipt")}
            </a>
          ) : null,
        ],
      ]}
    />
  );
}
