import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { TIME_24 } from "@/lib/time";
import { formatMoney } from "@/lib/money";
import { EVENT_TIME_ZONE } from "@/constants/events";
import {
  MY_COURSES_PATH,
  applicationHref,
  courseHref,
  learnHref,
} from "@/constants/academy";
import type { Money } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";
import type { AcademyPayChoice, Enrollment } from "@/types/academy";
import { payNowChoices } from "@/lib/academy";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import CourseStatusBadge from "./course-status-badge";
import PayDue from "./pay-due";
import {
  ActionPanel,
  BackLink,
  DetailCard,
  DetailRows,
  InvoiceLink,
} from "./detail-card";

// One enrollment: whether the trainee is blocked, the next installment to
// pay, the price and every installment with its invoice. `checkout` is the
// card payment the gateway just sent the customer back from, if any.
export default async function EnrollmentDetails({
  enrollment,
  checkout,
  payMethods,
  walletBalance,
}: {
  enrollment: Enrollment;
  checkout: Checkout | null;
  payMethods: Exclude<AcademyPayChoice, "pay_at_desk">[];
  walletBalance: Money | null;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.MyCourses"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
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
  const label = (group: string, value: string) => {
    const key = `${group}.${value}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : value;
  };

  const { course, price } = enrollment;
  const payable = ["pending_payment", "active"].includes(enrollment.status);
  // Installments are paid in order: the first one not paid yet.
  const next = payable
    ? enrollment.installments.find((item) => item.status !== "paid")
    : undefined;
  const openCheckout =
    next?.checkout?.status === "pending" ? next.checkout : null;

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

      {enrollment.blocked && enrollment.blocked_reason && (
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
          <Link
            href={applicationHref(enrollment.application)}
            className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("enrollment.enrollAgain")}
          </Link>
        </ActionPanel>
      )}

      {["active", "completed"].includes(enrollment.status) && (
        <ActionPanel tone="success">
          <p className="text-[14px]">{t("enrollment.learnBody")}</p>
          <Button
            asChild
            className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
          >
            <Link href={learnHref(enrollment.reference)}>
              {t("enrollment.learn")}
            </Link>
          </Button>
        </ActionPanel>
      )}

      {next && (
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
            walletBalance={walletBalance}
            total={next.total}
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
                <CourseStatusBadge status={installment.status} />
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
        <Link
          href={applicationHref(enrollment.application)}
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("enrollment.viewApplication")}
        </Link>
        <Link
          href={courseHref(course.slug)}
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("viewCourse")}
        </Link>
      </div>
    </div>
  );
}
