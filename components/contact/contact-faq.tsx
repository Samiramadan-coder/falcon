import { getTranslations } from "next-intl/server";
import { contactFaq } from "@/constants/contact";
import { getBusinessSettings } from "@/lib/business-settings";
import FaqSection from "@/components/reusable/faq-section";

export default async function ContactFaq() {
  const [t, settings] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
  ]);
  // Only some answers use these; next-intl ignores the rest.
  const values = {
    minutes: settings.booking.check_in_minutes_before,
    hours: settings.cancellation.full_refund_hours,
  };

  return (
    <FaqSection
      title={t("Pages.Contact.faq.title")}
      items={contactFaq.map((key) => ({
        id: key,
        question: t(`Pages.Contact.faq.items.${key}.question`),
        answer: t(`Pages.Contact.faq.items.${key}.answer`, values),
      }))}
    />
  );
}
