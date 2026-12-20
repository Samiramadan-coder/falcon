import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Building2, FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getMyCorporateOrders } from "@/lib/corporate";
import { getFeatures } from "@/lib/site-config";
import { loadPageSearchParams } from "@/lib/page-search-params";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import Container from "@/components/reusable/container";
import PageNav from "@/components/reusable/page-nav";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import OrderList from "@/components/business/orders/order-list";
import OrdersHeading from "@/components/business/orders/orders-heading";

const linkClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-11 gap-2 rounded-xl px-5 font-semibold",
);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.orders");

  return { title: t("title"), robots: { index: false } };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function BusinessOrdersPage({
  searchParams,
}: PageProps<"/[locale]/business/orders">) {
  const { page } = await loadPageSearchParams(searchParams);
  const [t, { isHrefOn }, orders] = await Promise.all([
    getTranslations("Pages.ForBusiness.orders"),
    getFeatures(),
    getMyCorporateOrders(page),
  ]);

  return (
    <Container className={accountPageClassName}>
      <OrdersHeading />
      <div className="mt-5 flex flex-wrap gap-3 empty:hidden">
        {orders && (
          <Link href={businessRoutes.company} className={linkClassName}>
            <Building2 className="size-4" aria-hidden="true" />
            {t("company")}
          </Link>
        )}
        {isHrefOn(businessRoutes.quotes) && (
          <Link href={businessRoutes.quotes} className={linkClassName}>
            <FileText className="size-4" aria-hidden="true" />
            {t("quotes")}
          </Link>
        )}
      </div>

      <div className="mt-8">
        {orders?.data.length ? (
          <OrderList orders={orders.data} />
        ) : (
          <AccountEmpty
            action={
              isHrefOn("/business") && (
                <Link
                  href="/business"
                  className={cn(
                    buttonVariants(),
                    "h-11 rounded-xl px-5 font-semibold",
                  )}
                >
                  {t("browse")}
                </Link>
              )
            }
          >
            {t("empty")}
          </AccountEmpty>
        )}

        {orders && (
          <PageNav
            label={t("pagination")}
            page={orders.meta.current_page}
            lastPage={orders.meta.last_page}
            href={(target) => `${businessRoutes.orders}?page=${target}`}
          />
        )}
      </div>
    </Container>
  );
}
