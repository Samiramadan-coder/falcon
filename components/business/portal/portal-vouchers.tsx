import { getTranslations } from "next-intl/server";
import { Download, Printer } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getCorporateCatalog } from "@/lib/corporate";
import {
  getPortalOrders,
  getPortalOverview,
  getPortalVouchers,
} from "@/lib/portal";
import {
  portalVoucherSearch,
  type PortalVoucherFilter,
} from "@/lib/business-search-params";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import { AccountEmpty } from "@/components/reusable/account-list";
import PageNav from "@/components/reusable/page-nav";
import PortalVoucherFilters from "./portal-voucher-filters";
import PortalVoucherTable from "./portal-voucher-table";

const downloadClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-11 gap-2 rounded-xl px-5 font-semibold",
);

// Every code of the company. The CSV and the cards follow the filters.
export default async function PortalVouchers({
  filter,
}: {
  filter: PortalVoucherFilter;
}) {
  const [t, overview, catalog, orders, vouchers] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.vouchers"),
    getPortalOverview(),
    getCorporateCatalog(),
    // Only fills the order filter.
    getPortalOrders(1, 100).catch(() => null),
    getPortalVouchers(filter),
  ]);
  if (!overview) return null;

  const counts = overview.vouchers;
  const search = portalVoucherSearch({ ...filter, page: 1 });
  const filtered = search !== "";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        <a
          href={`/api/business/portal/vouchers${search}`}
          download
          className={downloadClassName}
        >
          <Download className="size-4" aria-hidden="true" />
          {t("download")}
        </a>
        <Link
          href={`${businessRoutes.cards}${search}`}
          target="_blank"
          className={downloadClassName}
        >
          <Printer className="size-4" aria-hidden="true" />
          {t("cards")}
        </Link>
      </div>

      <PortalVoucherFilters
        counts={{
          all: counts.issued,
          unassigned: counts.unassigned,
          assigned: counts.assigned,
          booked: counts.booked,
          used: counts.used,
          expiring: counts.expiring_30_days,
          expired: counts.expired,
          void: counts.void,
        }}
        products={catalog.products.map(({ key, name }) => ({ key, name }))}
        orders={
          orders?.data
            .filter((order) => order.vouchers_url)
            .map((order) => order.number) ?? []
        }
      >
        {vouchers.data.length ? (
          <PortalVoucherTable
            // A new page or filter starts with nothing picked.
            key={`${search}|${filter.page}`}
            vouchers={vouchers.data}
          />
        ) : (
          <AccountEmpty>{t(filtered ? "noMatch" : "empty")}</AccountEmpty>
        )}
        <PageNav
          label={t("pagination")}
          page={vouchers.meta.current_page}
          lastPage={vouchers.meta.last_page}
          href={(page) =>
            `${businessRoutes.vouchers}${portalVoucherSearch({ ...filter, page })}`
          }
        />
      </PortalVoucherFilters>
    </div>
  );
}
