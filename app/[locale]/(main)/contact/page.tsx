import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.contact") };
}

export default async function ContactPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-332 mt-19 py-10 md:py-15">
      <PageHeading
        title={t("Header.contact")}
        description="Ask us about flights, courses or events. We usually reply within one working day."
        subtitle="We are here to help"
      />
    </Container>
  );
}
