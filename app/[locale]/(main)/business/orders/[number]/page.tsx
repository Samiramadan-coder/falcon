import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import { getCheckout } from "@/lib/api/wallet";
import { firstParam } from "@/lib/first-param";
import {
  companyLogoSrc,
  getCorporateOrder,
  getMyCompany,
  isCompanyOwner,
} from "@/lib/corporate";
import { loadVoucherSearchParams } from "@/lib/business-search-params";
import Container from "@/components/reusable/container";
import OrderConfirmation from "@/components/business/order-confirmation";
import OrderLogo from "@/components/business/orders/order-logo";
import OrderVouchers from "@/components/business/orders/order-vouchers";
import type { CorporateOrderStatus } from "@/types/corporate";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.order");

  return { title: t("label"), robots: { index: false } };
}

// Before the vouchers are issued or printed, the logo can still be replaced.
const LOGO_OPEN_STATUSES: CorporateOrderStatus[] = [
  "pending_approval",
  "awaiting_payment",
  "paid",
];

// Signed-in only (PROTECTED_ROUTES). The API answers 404 for another
// company's order, which shows not-found like an unknown number.
export default async function BusinessOrderPage({
  params,
  searchParams,
}: PageProps<"/[locale]/business/orders/[number]">) {
  const [{ number }, query, filter] = await Promise.all([
    params,
    searchParams,
    // The voucher list's filters and page.
    loadVoucherSearchParams(searchParams),
  ]);
  const checkoutId = firstParam(query.checkout);
  const [order, checkout] = await Promise.all([
    getCorporateOrder(number),
    checkoutId ? getCheckout(checkoutId) : null,
  ]);
  if (!order) notFound();

  const withLogo = order.price.logo && order.status !== "cancelled";
  const [company, user] = withLogo
    ? await Promise.all([getMyCompany(), getCurrentUser()])
    : [null, null];
  const logoSrc = companyLogoSrc(company);

  return (
    <Container className="max-w-240 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <OrderConfirmation
        order={order}
        checkout={checkout?.ok ? checkout.data : null}
      >
        {withLogo && (
          <OrderLogo
            savedSrc={logoSrc}
            // Once the vouchers are out, a logo can only be added.
            canUpload={
              isCompanyOwner(company, user) &&
              (!logoSrc || LOGO_OPEN_STATUSES.includes(order.status))
            }
          />
        )}
        <OrderVouchers order={order} filter={filter} />
      </OrderConfirmation>
    </Container>
  );
}
