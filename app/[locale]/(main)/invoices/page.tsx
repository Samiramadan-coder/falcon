import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import InvoiceList from "@/components/invoices/invoice-list";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getMyInvoices } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Invoices");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function InvoicesPage() {
  const [t, invoices] = await Promise.all([
    getTranslations("Pages.Invoices"),
    getMyInvoices(),
  ]);

  return (
    <Container className={accountPageClassName}>
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />

      <div className="mt-8">
        <InvoiceList invoices={invoices} />
      </div>
    </Container>
  );
}
