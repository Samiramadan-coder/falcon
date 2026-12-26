import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getFeatures } from "@/lib/site-config";
import { getPortalOrders } from "@/lib/portal";
import { loadPageSearchParams } from "@/lib/page-search-params";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import PageNav from "@/components/reusable/page-nav";
import { AccountEmpty } from "@/components/reusable/account-list";
import OrderList from "@/components/business/orders/order-list";
import PortalShell from "@/components/business/portal/portal-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.orders");

  return { title: t("title"), robots: { index: false } };
}

async function Orders({ page }: { page: number }) {
  const [t, { isHrefOn }, orders] = await Promise.all([
    getTranslations("Pages.ForBusiness.orders"),
    getFeatures(),
    getPortalOrders(page),
  ]);

  return (
    <div className="flex flex-col gap-5">
      {isHrefOn(businessRoutes.quotes) && (
        <Link
          href={businessRoutes.quotes}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 w-fit gap-2 rounded-xl px-5 font-semibold",
          )}
        >
          <FileText className="size-4" aria-hidden="true" />
          {t("quotes")}
        </Link>
      )}
      {orders.data.length ? (
        <OrderList
          orders={orders.data}
          buyAgain={isHrefOn(businessRoutes.build)}
        />
      ) : (
        <AccountEmpty>{t("empty")}</AccountEmpty>
      )}
      <PageNav
        label={t("pagination")}
        page={orders.meta.current_page}
        lastPage={orders.meta.last_page}
        href={(target) => `${businessRoutes.orders}?page=${target}`}
      />
    </div>
  );
}

export default async function PortalOrdersPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/orders">) {
  const { page } = await loadPageSearchParams(searchParams);

  return (
    <PortalShell tab="orders">
      <Orders page={page} />
    </PortalShell>
  );
}
