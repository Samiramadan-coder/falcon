import { getTranslations } from "next-intl/server";
import { contactFaq } from "@/constants/contact";
import FaqSection from "@/components/reusable/faq-section";

export default async function ContactFaq() {
  const t = await getTranslations();

  return (
    <FaqSection
      title={t("Pages.Contact.faq.title")}
      items={contactFaq.map((key) => ({
        id: key,
        question: t(`Pages.Contact.faq.items.${key}.question`),
        answer: t(`Pages.Contact.faq.items.${key}.answer`),
      }))}
    />
  );
}
