import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import GiftBuilder from "@/components/gift/gift-builder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.giftAFlight") };
}

export default function GiftAFlightPage() {
  return (
    <Container className="max-w-332 mt-21.25 py-10 md:py-15">
      <GiftBuilder />
    </Container>
  );
}
