import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import DocumentsList from "@/components/documents/documents-list";
import DocumentsHeading from "@/components/documents/documents-heading";
import { accountPageClassName } from "@/components/reusable/account-list";
import { getMyMembership } from "@/lib/membership";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Documents");

  return { title: t("metaTitle") };
}

// Signed-in only (/more is in PROTECTED_ROUTES); error.tsx shows if the
// fetch fails.
export default async function DocumentsPage() {
  const info = await getMyMembership();

  return (
    <Container className={accountPageClassName}>
      <DocumentsHeading />

      <div className="mt-8">
        <DocumentsList info={info} />
      </div>
    </Container>
  );
}
