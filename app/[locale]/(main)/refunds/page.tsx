import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import RefundList from "@/components/refunds/refund-list";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getMyRefunds } from "@/lib/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Refunds");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function RefundsPage() {
  const [t, refunds] = await Promise.all([
    getTranslations("Pages.Refunds"),
    getMyRefunds(),
  ]);

  return (
    <Container className={accountPageClassName}>
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />

      <div className="mt-8">
        <RefundList refunds={refunds} />
      </div>
    </Container>
  );
}
