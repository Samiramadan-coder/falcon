import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCorporateOrder } from "@/lib/corporate";
import Container from "@/components/reusable/container";
import OrderConfirmation from "@/components/business/order-confirmation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.order");

  return { title: t("label"), robots: { index: false } };
}

// Signed-in only (PROTECTED_ROUTES). The API answers 404 for another
// company's order, which shows not-found like an unknown number.
export default async function BusinessOrderPage({
  params,
  searchParams,
}: PageProps<"/[locale]/business/orders/[number]">) {
  const [{ number }, query] = await Promise.all([params, searchParams]);
  const order = await getCorporateOrder(number);
  if (!order) notFound();

  return (
    <Container className="max-w-240 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <OrderConfirmation
        order={order}
        returnedFromCard={typeof query.checkout === "string"}
      />
    </Container>
  );
}
