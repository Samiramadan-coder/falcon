import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { FileText, Receipt } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { buttonVariants } from "@/components/ui/button";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import CorporateTotals from "@/components/business/corporate-totals";
import type { CorporateOrder } from "@/types/corporate";

// The statuses the page words; anything newer from the API shows the
// generic text and still lists the order.
const STATUSES = [
  "pending_approval",
  "awaiting_payment",
  "paid",
  "issued",
  "printing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

const documentClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-12 gap-2 rounded-full px-6 font-bold",
);

// What happens to a corporate order: its status, what is due, and the
// proforma invoice, or the tax invoice once it is paid in full. The documents
// carry no signature or stamp.
export default async function OrderConfirmation({
  order,
  returnedFromCard,
}: {
  order: CorporateOrder;
  // The customer came back from the card gateway (?checkout=).
  returnedFromCard: boolean;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness.order"),
    getFormatter(),
    getLocale(),
  ]);
  const money = (value: { amount: number; currency: string }) =>
    formatMoney(value.amount, value.currency, locale);
  const status = STATUSES.find((item) => item === order.status) ?? "unknown";
  const awaitingPayment = order.status === "awaiting_payment";
  const date = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "long" });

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

      {returnedFromCard && (
        <CheckoutNotice
          checkout={{ status: awaitingPayment ? "pending" : "paid" }}
          text={{
            paid: t("card.paid"),
            pending: t("card.pending"),
            failed: t("card.failed"),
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
          {t(`status.${status}.description`, { number: order.number })}
        </p>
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
            href={`/api/invoices/${encodeURIComponent(order.invoice.number)}`}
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
        <Link href="/business" className={documentClassName}>
          {t("back")}
        </Link>
      </div>
    </div>
  );
}
