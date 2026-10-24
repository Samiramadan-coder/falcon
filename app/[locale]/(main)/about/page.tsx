import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageHeading from "@/components/main/page-heading";
import Container from "@/components/reusable/container";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.about") };
}

export default async function AboutPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-340 mt-19 py-10 md:py-15">
      <PageHeading title={t("Header.about")} description="" subtitle="" />
    </Container>
  );
}
