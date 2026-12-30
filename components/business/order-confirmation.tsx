import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { FileText, Receipt } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { businessRoutes, orderStatusKey } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import CorporateTotals from "@/components/business/corporate-totals";
import PayByCard from "@/components/reusable/pay-by-card";
import { payOrderByCard } from "@/lib/api/corporate";
import type { CorporateOrder } from "@/types/corporate";
import type { Checkout } from "@/types/wallet";

const documentClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-12 gap-2 rounded-full px-6 font-bold",
);

// What happens to a corporate order: its status, what is due, and the
// proforma invoice, or the tax invoice once it is paid in full. The documents
// carry no signature or stamp.
export default async function OrderConfirmation({
  order,
  checkout,
  children,
}: {
  order: CorporateOrder;
  // The card payment the gateway just sent the customer back from
  // (?checkout=), or null.
  checkout: Checkout | null;
  // Under the status: the order's vouchers.
  children?: React.ReactNode;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness.order"),
    getFormatter(),
    getLocale(),
  ]);
  const money = (value: { amount: number; currency: string }) =>
    formatMoney(value.amount, value.currency, locale);
  const status = orderStatusKey(order.status);
  const date = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "long" });
  // A card order still owing: it can be paid (again) by card from here.
  const payByCard =
    order.payment_method === "card" &&
    order.status === "awaiting_payment" &&
    order.balance.amount > 0 &&
    checkout?.status !== "pending";

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-[15px] font-semibold text-primary">{t("label")}</p>
        <h1
          dir="ltr"
          className="w-fit font-big-shoulders text-[44px] font-extrabold leading-none md:text-[56px]"
        >
          {order.number}
        </h1>
      </header>

      {checkout && (
        <CheckoutNotice
          checkout={checkout}
          text={{
            paid: t("card.paid"),
            pending: t("card.pending"),
            failed: checkout.failure
              ? t("card.failed", { reason: checkout.failure.message })
              : t("card.failedGeneric"),
          }}
        />
      )}

      <section
        aria-labelledby="order-status"
        className="flex flex-col gap-3 rounded-[28px] border border-primary/60 bg-primary/10 p-6 md:p-8"
      >
        <h2 id="order-status" className="text-[22px] font-bold">
          {t(`status.${status}.title`)}
        </h2>
        <p className="max-w-[60ch] text-[15px] text-foreground-2">
          {status === "awaiting_payment" && order.payment_method === "card"
            ? t("status.awaiting_payment.cardDescription")
            : t(`status.${status}.description`, { number: order.number })}
        </p>
        {payByCard && (
          <PayByCard
            reference={order.number}
            pay={payOrderByCard}
            label={t("card.pay", { amount: money(order.balance) })}
            className="h-12 w-fit cursor-pointer gap-2 rounded-full px-6 font-bold"
          />
        )}
        {order.status === "pending_approval" && order.approval?.reason && (
          <p className="text-[14px] text-foreground-2/80">
            {t(`approval.${order.approval.reason}`)}
          </p>
        )}
        {order.cancelled?.reason && (
          <p className="text-[14px] text-foreground-2/80">
            {order.cancelled.reason}
          </p>
        )}
      </section>

      {children}

      <section
        aria-labelledby="order-details"
        className="flex flex-col gap-6 rounded-[28px] border border-border bg-card p-6 md:p-8"
      >
        <h2 id="order-details" className="text-[22px] font-bold">
          {t("details")}
        </h2>

        <dl className="grid grid-cols-1 gap-4 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-foreground-2">{t("company")}</dt>
            <dd className="font-bold">{order.company.name}</dd>
            {order.company.trn && (
              <dd className="text-foreground-2">
                {t("trn")} <bdi dir="ltr">{order.company.trn}</bdi>
              </dd>
            )}
          </div>
          <div>
            <dt className="text-foreground-2">{t("paymentMethod")}</dt>
            <dd className="font-bold">
              {t(`methods.${order.payment_method}`)}
            </dd>
            {order.due_on && (
              <dd className="text-foreground-2">
                {t("dueOn", { date: date(order.due_on) })}
              </dd>
            )}
          </div>
          {order.delivery && (
            <div>
              <dt className="text-foreground-2">{t("delivery")}</dt>
              <dd className="font-bold">
                {t(`deliveries.${order.delivery.method}`)}
              </dd>
              {order.delivery.address && (
                <dd className="text-foreground-2">{order.delivery.address}</dd>
              )}
              {order.delivery.contact_name && (
                <dd className="text-foreground-2">
                  {t("deliverTo", { name: order.delivery.contact_name })}
                  {order.delivery.phone && (
                    <>
                      {" · "}
                      <bdi dir="ltr">{order.delivery.phone}</bdi>
                    </>
                  )}
                </dd>
              )}
            </div>
          )}
          {order.quote_number && (
            <div>
              <dt className="text-foreground-2">{t("quote")}</dt>
              <dd dir="ltr" className="w-fit font-bold">
                {order.quote_number}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-foreground-2">{t("placedOn")}</dt>
            <dd className="font-bold">{date(order.created_at)}</dd>
          </div>
        </dl>

        <CorporateTotals price={order.price} />

        <dl className="flex flex-col gap-2 border-t border-border pt-4 text-[15px]">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-foreground-2">{t("paid")}</dt>
            <dd className="font-bold tabular-nums">
              {money(order.paid)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-bold">{t("balance")}</dt>
            <dd className="font-bold tabular-nums">
              {money(order.balance)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap gap-3">
        {order.invoice ? (
          <a
            href={`/api/invoices/${encodeURIComponent(order.invoice)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={documentClassName}
          >
            <Receipt className="size-4" aria-hidden="true" />
            {t("taxInvoice")}
          </a>
        ) : (
          order.status !== "cancelled" && (
            <a
              href={`/api/business/orders/${encodeURIComponent(order.number)}/proforma`}
              target="_blank"
              rel="noopener noreferrer"
              className={documentClassName}
            >
              <FileText className="size-4" aria-hidden="true" />
              {t("proforma")}
            </a>
          )
        )}
        <Link href={businessRoutes.orders} className={documentClassName}>
          {t("back")}
        </Link>
      </div>
    </div>
  );
}
