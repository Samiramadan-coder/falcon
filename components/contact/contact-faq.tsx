import { getTranslations } from "next-intl/server";
import { getFaqs } from "@/lib/faqs";
import FaqSection from "@/components/reusable/faq-section";

export default async function ContactFaq() {
  const [t, faqs] = await Promise.all([getTranslations(), getFaqs("general")]);

  return <FaqSection title={t("Pages.Contact.faq.title")} items={faqs} />;
}
