import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { getCorporateVouchers } from "@/lib/corporate";
import { businessRoutes } from "@/constants/business";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import PageNav from "@/components/reusable/page-nav";
import SectionCard from "@/components/business/section-card";
import type { CorporateOrder, CorporateVoucher } from "@/types/corporate";
import CopyCode from "./copy-code";

const statusClassName: Record<string, string> = {
  ready: "bg-emerald-500/12 text-emerald-400",
  booked: "bg-primary/12 text-primary",
  used: "bg-sky-500/12 text-sky-400",
  void: "bg-destructive/12 text-destructive",
};

async function VoucherRow({ voucher }: { voucher: CorporateVoucher }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness.order.vouchers"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const statusKey = `statuses.${voucher.status}` as Parameters<typeof t.has>[0];

  return (
    <li className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-center gap-1">
          <span dir="ltr" className="font-mono text-[15px] font-semibold">
            {voucher.code}
          </span>
          {voucher.status === "ready" && <CopyCode code={voucher.code} />}
        </div>
        <p className="text-[13px] text-foreground-2">
          {voucher.product.name[locale]}
          {" · "}
          {t("expiresOn", {
            date: formatDate(format, voucher.expires_on, {
              dateStyle: "medium",
            }),
          })}
        </p>
      </div>
      <Badge
        className={cn(
          "h-6 shrink-0 px-2.5 text-[13px]",
          statusClassName[voucher.status] ?? "bg-foreground/10 text-foreground-2",
        )}
      >
        {/* The API's raw value for statuses not translated yet. */}
        {t.has(statusKey) ? t(statusKey as "statuses.ready") : voucher.status}
      </Badge>
    </li>
  );
}

// The codes of an order and the CSV with all of them. Before they are issued
// it says when they come; a cancelled order never issued any.
export default async function OrderVouchers({
  order,
  page,
}: {
  order: CorporateOrder;
  page: number;
}) {
  const issued = !!order.vouchers_url;
  if (!issued && order.status === "cancelled") return null;

  const [t, vouchers] = await Promise.all([
    getTranslations("Pages.ForBusiness.order.vouchers"),
    issued ? getCorporateVouchers(order.number, page) : null,
  ]);

  return (
    <div id="vouchers" className="scroll-mt-28">
      <SectionCard
        id="order-vouchers"
        title={t("title")}
        description={issued ? t("description") : t("pending")}
      >
        {issued && (
          <>
            <a
              href={`/api/business/orders/${encodeURIComponent(order.number)}/vouchers`}
              download
              className={cn(
                buttonVariants(),
                "h-12 w-fit gap-2 rounded-full px-6 font-bold",
              )}
            >
              <Download className="size-4" aria-hidden="true" />
              {t("download")}
            </a>

            {!vouchers ? (
              <p role="alert" className="text-[14px] text-destructive">
                {t("failed")}
              </p>
            ) : vouchers.data.length ? (
              <ul className="divide-y divide-border border-t border-border">
                {vouchers.data.map((voucher) => (
                  <VoucherRow key={voucher.code} voucher={voucher} />
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-foreground-2">{t("empty")}</p>
            )}

            {vouchers && (
              <PageNav
                label={t("pagination")}
                page={vouchers.meta.current_page}
                lastPage={vouchers.meta.last_page}
                href={(target) =>
                  `${businessRoutes.order(order.number)}?page=${target}#vouchers`
                }
              />
            )}
          </>
        )}
      </SectionCard>
    </div>
  );
}
