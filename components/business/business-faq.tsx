import { getTranslations } from "next-intl/server";
import { businessFaq, corporateConfig } from "@/constants/business";
import FaqSection from "@/components/reusable/faq-section";

export default async function BusinessFaq() {
  const t = await getTranslations();
  // Only some answers use these; next-intl ignores the rest.
  const values = {
    ...corporateConfig.validityMonths,
    vat: corporateConfig.vatRate * 100,
  };

  return (
    <FaqSection
      title={t("Pages.ForBusiness.faq.title")}
      items={businessFaq.map((key) => ({
        id: key,
        question: t(`Pages.ForBusiness.faq.items.${key}.question`),
        answer: t(`Pages.ForBusiness.faq.items.${key}.answer`, values),
      }))}
    />
  );
}
