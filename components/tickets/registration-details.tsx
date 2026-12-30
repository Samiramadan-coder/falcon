import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { translateOr } from "@/lib/translate-or";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatDateTime } from "@/lib/time";
import { formatMoney } from "@/lib/money";
import { eventHref, ticketsHref } from "@/constants/events";
import type { EventRegistration } from "@/types/events";
import type { Checkout } from "@/types/wallet";
import { Separator } from "@/components/ui/separator";
import {
  BackLink,
  DetailCard,
  DetailRow,
  DetailRows,
  InvoiceLink,
} from "@/components/reusable/detail/detail-card";
import BoardingPassQr from "@/components/booking/boarding-pass-qr";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import TicketStatusBadge from "./ticket-status-badge";
import CancelRegistration from "./cancel-registration";
import PayByCard from "@/components/reusable/pay-by-card";
import { payEventRegistration } from "@/lib/api/event-registrations";
import { eventWhen } from "./event-when";

// A free registration before the event starts, or one still waiting for its
// card payment. The API has the last word (event_registration_not_cancellable);
// this only hides the button where it could never work. A server component
// renders once per request, so reading the clock here is stable.
function isCancellable({ status, payment, event }: EventRegistration) {
  if (Date.parse(event.starts_at) <= Date.now()) return false;
  return (
    status === "pending_payment" ||
    (status === "confirmed" && payment.status === "free")
  );
}

// One registration: the event, a card per ticket with its QR code, the price
// and the payment. While a card payment is open it offers to pay again; a
// free registration before the event, or an unpaid one, can be cancelled.
// `checkout` is the card payment the gateway just sent the customer back
// from, if any.
export default async function RegistrationDetails({
  registration,
  checkout,
}: {
  registration: EventRegistration;
  checkout: Checkout | null;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Tickets"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const { event, price, payment } = registration;
  const { date, time } = await eventWhen(event);
  const money = (amount: { amount: number; currency: string }) =>
    formatMoney(amount.amount, amount.currency, locale);
  const dateTime = (iso: string) => formatDateTime(format, iso);
  // Falls back to the API's raw value for anything not translated yet.
  const label = (group: string, value: string) =>
    translateOr(t, `${group}.${value}`, value);

  const eventName = event.name[locale];
  const awaitingPayment = registration.status === "pending_payment";
  const cancellable = isCancellable(registration);
  const openCheckout =
    registration.checkout?.status === "pending" ? registration.checkout : null;
  const free = price.total.amount === 0;
  const cancelReason = registration.cancel_reason
    ? label("cancelReasons", registration.cancel_reason)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={ticketsHref()} label={t("details.back")} />

      <header className="flex flex-col gap-2">
        <p className="text-sm text-foreground-2">
          {t("details.reference")}{" "}
          <span dir="ltr" className="font-semibold text-foreground">
            {registration.reference}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
            {eventName}
          </h1>
          <TicketStatusBadge status={registration.status} />
        </div>
        <p className="text-sm text-foreground-2">
          {registration.cancelled_at
            ? t("details.cancelledOn", {
                date: dateTime(registration.cancelled_at),
              })
            : t("details.registeredOn", {
                date: dateTime(registration.created_at),
              })}
          {cancelReason && <> · {cancelReason}</>}
        </p>
      </header>

      {checkout && (
        <CheckoutNotice
          checkout={checkout}
          text={{
            paid: t("checkout.paid"),
            pending: t("checkout.pending"),
            failed: checkout.failure
              ? t("checkout.failed", { reason: checkout.failure.message })
              : t("checkout.failedGeneric"),
          }}
        />
      )}

      {awaitingPayment && (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/8 p-5">
          {openCheckout && (
            <p className="text-[14px]">
              {t("pay.expires", { time: dateTime(openCheckout.expires_at) })}
            </p>
          )}
          <PayByCard
            reference={registration.reference}
            pay={payEventRegistration}
            label={t("pay.action", { amount: money(price.total) })}
          />
        </div>
      )}

      {registration.status === "confirmed" &&
        payment.method === "pay_on_arrival" &&
        payment.status === "unpaid" && (
          <p className="rounded-2xl border border-primary/30 bg-primary/8 p-5 text-[14px]">
            {t("details.payOnArrival", { amount: money(price.total) })}
          </p>
        )}

      <DetailCard title={t("details.event")}>
        <DetailRows
          rows={[
            [t("details.date"), date],
            [t("details.time"), <span key="time" dir="ltr">{time}</span>],
            [t("details.location"), event.location[locale]],
          ]}
        />
        <Link
          href={eventHref(event.slug)}
          className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("details.viewEvent")}
        </Link>
      </DetailCard>

      <DetailCard title={t("details.tickets")}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {registration.tickets.map((ticket) => (
            <li
              key={ticket.code}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background/40 p-4 text-center"
            >
              <div className="flex w-full items-start justify-between gap-2 text-start">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate font-semibold">
                    {ticket.attendee_name}
                  </span>
                  <span dir="ltr" className="text-[13px] text-foreground-2">
                    {ticket.code}
                  </span>
                </div>
                <TicketStatusBadge
                  status={ticket.checked_in_at ? "checked_in" : ticket.status}
                />
              </div>
              {ticket.qr ? (
                <>
                  <BoardingPassQr
                    qr={ticket.qr}
                    label={t("details.qrLabel", { code: ticket.code })}
                    size={168}
                  />
                  <p className="text-[12px] text-foreground-2">
                    {ticket.checked_in_at
                      ? t("details.checkedIn", {
                          date: dateTime(ticket.checked_in_at),
                        })
                      : t("details.qrHint")}
                  </p>
                </>
              ) : (
                ticket.status === "pending" && (
                  <p className="text-[13px] text-foreground-2">
                    {t("details.qrPending")}
                  </p>
                )
              )}
            </li>
          ))}
        </ul>
      </DetailCard>

      <DetailCard title={t("details.price")}>
        <dl className="flex flex-col gap-3">
          {!free && (
            <>
              {price.lines.map((line) => (
                <DetailRow
                  key={line.key}
                  label={`${line.label[locale]} × ${line.quantity}`}
                  value={money(line.amount)}
                />
              ))}
              <DetailRow
                label={t("details.subtotal")}
                value={money(price.subtotal)}
              />
              {price.vat.amount > 0 && (
                <DetailRow
                  label={t("details.vat", { rate: price.vat_rate_percent })}
                  value={money(price.vat)}
                />
              )}
            </>
          )}
          {!free && <Separator />}
          <div className="flex justify-between gap-4 text-lg font-bold">
            <dt>{t("details.total")}</dt>
            <dd className="text-end text-primary">
              {free ? t("details.methods.free") : money(price.total)}
            </dd>
          </div>
          {!free && price.prices_include_vat && (
            <p className="text-[13px] text-foreground-2">
              {t("details.vatIncluded")}
            </p>
          )}
        </dl>
      </DetailCard>

      {!free && (
        <DetailCard title={t("details.payment")}>
          <DetailRows
            rows={[
              [t("details.method"), label("details.methods", payment.method)],
              [
                t("details.status"),
                label("details.paymentStatuses", payment.status),
              ],
              [
                t("details.paidOn"),
                payment.paid_at ? dateTime(payment.paid_at) : null,
              ],
              [
                t("details.invoice"),
                registration.invoice ? (
                  <InvoiceLink key="invoice" number={registration.invoice} />
                ) : null,
              ],
            ]}
          />
        </DetailCard>
      )}

      {cancellable && (
        <CancelRegistration
          reference={registration.reference}
          event={eventName}
          count={registration.quantity}
        />
      )}
    </div>
  );
}
