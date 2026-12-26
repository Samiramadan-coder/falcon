import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { businessRoutes, orderStatusKey } from "@/constants/business";
import { Badge } from "@/components/ui/badge";
import { AccountRow, Details } from "@/components/reusable/account-list";
import BuyAgain from "@/components/business/portal/buy-again";
import type { CorporateOrder } from "@/types/corporate";

const statusClassName: Partial<
  Record<ReturnType<typeof orderStatusKey>, string>
> = {
  pending_approval: "bg-amber-500/12 text-amber-400",
  awaiting_payment: "bg-amber-500/12 text-amber-400",
  issued: "bg-emerald-500/12 text-emerald-400",
  delivered: "bg-emerald-500/12 text-emerald-400",
  cancelled: "bg-destructive/12 text-destructive",
  unknown: "bg-foreground/10 text-foreground-2",
};

// The company's orders; a row opens the order with its codes and invoices.
export default async function OrderList({
  orders,
  buyAgain = false,
}: {
  orders: CorporateOrder[];
  // Offers to order the same again.
  buyAgain?: boolean;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness"),
    getFormatter(),
    getLocale(),
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => {
        const status = orderStatusKey(order.status);

        return (
          <AccountRow
            key={order.number}
            className="relative transition-colors hover:border-primary/50 has-focus-visible:border-primary"
            title={
              // The whole row is the link.
              <Link
                href={businessRoutes.order(order.number)}
                className="outline-none after:absolute after:inset-0"
              >
                <bdi dir="ltr">{order.number}</bdi>
              </Link>
            }
            details={
              <Details
                parts={[
                  format.dateTime(new Date(order.created_at), {
                    dateStyle: "medium",
                  }),
                  t("orders.vouchers", { count: order.voucher_count }),
                ]}
              />
            }
            amount={formatMoney(
              order.total.amount,
              order.total.currency,
              locale,
            )}
            note={
              <Badge
                className={cn(
                  "h-6 px-2.5 text-[13px]",
                  statusClassName[status] ?? "bg-primary/12 text-primary",
                )}
              >
                {t(`order.status.${status}.title`)}
              </Badge>
            }
            action={
              buyAgain && (
                <BuyAgain
                  number={order.number}
                  input={{
                    lines: order.price.lines.map(({ product, quantity }) => ({
                      product,
                      quantity,
                    })),
                    validity_months: order.price.validity_months,
                    logo: order.price.logo,
                    delivery: order.price.delivery,
                  }}
                />
              )
            }
          />
        );
      })}
    </ul>
  );
}
