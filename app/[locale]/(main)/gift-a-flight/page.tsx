import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageHeading from "@/components/main/page-heading";
import Container from "@/components/reusable/container";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.giftAFlight") };
}

export default async function GiftAFlightPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-332 mt-19 py-10 md:py-15">
      <PageHeading
        title={t("Header.giftAFlight")}
        description={t("Pages.GiftAFlight.description")}
        subtitle={t("Pages.GiftAFlight.subtitle")}
        descriptionClassName="max-w-[56ch]"
      />
    </Container>
  );
}
