import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.events") };
}

export default async function EventsPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-275 mt-19 py-10 md:py-15">
      <PageHeading
        title={t("Header.events")}
        description={t("Pages.Events.description")}
        subtitle={t("Pages.Events.subtitle")}
      />
    </Container>
  );
}
