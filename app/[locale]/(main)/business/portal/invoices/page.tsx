import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { getPortalInvoices } from "@/lib/portal";
import { loadPageSearchParams } from "@/lib/page-search-params";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import PageNav from "@/components/reusable/page-nav";
import {
  AccountEmpty,
  AccountRow,
  Details,
} from "@/components/reusable/account-list";
import PortalShell from "@/components/business/portal/portal-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal.tabs");

  return { title: t("invoices"), robots: { index: false } };
}

async function Invoices({ page }: { page: number }) {
  const [t, format, locale, invoices] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.invoices"),
    getFormatter(),
    getLocale(),
    getPortalInvoices(page),
  ]);
  if (!invoices.data.length) return <AccountEmpty>{t("empty")}</AccountEmpty>;

  return (
    <>
      <ul className="flex flex-col gap-3">
        {invoices.data.map((invoice) => (
          <AccountRow
            key={invoice.number}
            icon={<FileText />}
            title={<bdi dir="ltr">{invoice.number}</bdi>}
            details={
              <Details
                parts={[
                  <bdi key="order" dir="ltr">
                    {invoice.invoiced_for.reference}
                  </bdi>,
                  formatDate(format, invoice.issued_at, {
                    dateStyle: "medium",
                  }),
                ]}
              />
            }
            amount={formatMoney(
              invoice.total.amount,
              invoice.total.currency,
              locale,
            )}
            note={<span className="text-foreground-2">{t("tax")}</span>}
            action={
              <a
                href={`/api/business/portal/invoices/${encodeURIComponent(invoice.number)}`}
                target="_blank"
                rel="noopener"
                aria-label={t("openLabel", { number: invoice.number })}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 shrink-0 rounded-xl px-3.5 text-[13px] font-semibold text-primary",
                )}
              >
                {t("open")}
              </a>
            }
          />
        ))}
      </ul>
      <PageNav
        label={t("pagination")}
        page={invoices.meta.current_page}
        lastPage={invoices.meta.last_page}
        href={(target) => `${businessRoutes.invoices}?page=${target}`}
      />
    </>
  );
}

export default async function PortalInvoicesPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/invoices">) {
  const { page } = await loadPageSearchParams(searchParams);

  return (
    <PortalShell tab="invoices">
      <Invoices page={page} />
    </PortalShell>
  );
}
