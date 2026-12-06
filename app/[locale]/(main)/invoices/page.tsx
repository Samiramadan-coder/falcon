import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import InvoiceList from "@/components/invoices/invoice-list";
import InvoicesHeading from "@/components/invoices/invoices-heading";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getMyInvoices, getMyRefunds } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Invoices");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function InvoicesPage() {
  // Refunds only add a "Refunded" note to an invoice: without them the list
  // still shows, just without notes.
  const [invoices, refunds] = await Promise.all([
    getMyInvoices(),
    getMyRefunds().catch(() => []),
  ]);

  return (
    <Container className={accountPageClassName}>
      <InvoicesHeading />

      <div className="mt-8">
        <InvoiceList invoices={invoices} refunds={refunds} />
      </div>
    </Container>
  );
}
