import { getTranslations } from "next-intl/server";
import { businessFaq, corporateConfig } from "@/constants/business";
import FaqSection from "@/components/reusable/faq-section";
import { getBusinessSettings } from "@/lib/business-settings";

export default async function BusinessFaq() {
  const [t, settings] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
  ]);
  // Only some answers use these; next-intl ignores the rest.
  const values = {
    ...corporateConfig.validityMonths,
    vat: settings.tax.vat_rate_percent,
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
