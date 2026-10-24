import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageHeading from "@/components/main/page-heading";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Footer.liabilityWaiver") };
}

export default async function LiabilityWaiverPage() {
  const t = await getTranslations();

  return <PageHeading title={t("Footer.liabilityWaiver")} />;
}
