import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import InvoiceList from "@/components/invoices/invoice-list";
import InvoicesHeading from "@/components/invoices/invoices-heading";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getMyInvoices } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Invoices");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function InvoicesPage() {
  const invoices = await getMyInvoices();

  return (
    <Container className={accountPageClassName}>
      <InvoicesHeading />

      <div className="mt-8">
        <InvoiceList invoices={invoices} />
      </div>
    </Container>
  );
}
