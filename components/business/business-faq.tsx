import { getTranslations } from "next-intl/server";
import { getFaqs } from "@/lib/faqs";
import FaqSection from "@/components/reusable/faq-section";

export default async function BusinessFaq() {
  const [t, faqs] = await Promise.all([getTranslations(), getFaqs("business")]);

  return <FaqSection title={t("Pages.ForBusiness.faq.title")} items={faqs} />;
}
